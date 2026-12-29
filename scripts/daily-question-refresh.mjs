#!/usr/bin/env node
/**
 * LearnQuest Daily Question Refresh & Public Web Crawler
 *
 * Zero-dependency Node.js 20+ script that:
 *  1. Crawls public kid-safe educational APIs:
 *     - CountriesNow (world capitals & reverse country lookup -> `geo`)
 *     - Datamuse (kid-friendly synonyms & antonyms -> `gram`)
 *     - Open Trivia DB (easy/medium Science, Animals, Geography, Tech -> `sci`,`nat`,`geo`,`explora`,`scioly`)
 *     - The Trivia API v2 (Science & Geography -> `sci`,`nat`,`geo`)
 *  2. Optionally calls Gemini (`GEMINI_API_KEY`) or OpenAI (`OPENAI_API_KEY`) to generate fresh
 *     curriculum-aligned K-5 questions across ALL LearnQuest subjects including competitions
 *     (`scioly`, `moems`, `nlmc`, `invent`, `explora`, `kang`, `rsm`, `gram`, `geo`, `nat`).
 *  3. Filters strictly for K-5 kid safety & age appropriateness, deduplicates via SHA-256
 *     fingerprints, validates options, and upserts into Supabase `public.question_bank`
 *     plus logs a summary row in `public.question_refresh_runs`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';

const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://svkergbiagsjlichweag.supabase.co').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

const args = process.argv.slice(2);
const dumpIdx = args.indexOf('--dump');
const DUMP_PATH = dumpIdx >= 0 ? args[dumpIdx + 1] : '';

// Strict K-5 safety & age-appropriateness blocklist.
const UNSAFE_RE = /\b(alcohol|beer|wine|whiskey|vodka|drunk|cocktail|cigarette|tobacco|nicotine|vape|smoke|smoking|drug|cocaine|heroin|marijuana|cannabis|weed|opium|meth|lsd|porn|sex|sexual|nude|naked|erotic|murder|kill|killed|killing|assassin|assassinate|suicide|genocide|massacre|slaughter|torture|rape|terrorist|terrorism|bomb|nuclear weapon|gun|rifle|pistol|shotgun|bullet|war|wwi|wwii|nazi|hitler|holocaust|slavery|slave|execution|behead|prison|jail|crime|criminal|mafia|gang|gamble|gambling|casino|poker|blackjack|slot machine|betting|horror|gore|bloody|vampire|zombie|demon|devil|hell|satan|curse|swear|damn|shit|fuck|bitch|bastard|dick|ass|boob|breast|penis|vagina|pregnant|abortion|condom|viagra|divorce|cheating|prostitute|brothel|strippers?|adult|nsfw|r-rated|rated r|m-rated|deadly|surgical|surgery|rhinoplasty|plastic surgery|disease|virus|cholera|tuberculosis|syphilis|herpes|cancer|tumor|pathogen|epidemic|pandemic|autopsy|cadaver|corpse|morgue|plutonium|uranium|radioactive|isotopes?|half-life|schizophrenia|depression|anxiety disorder|opioid|overdose|poisoning|toxic shock|reproduction|sperm|uterus|hormone|chromosome|ribosome|crossover|dna synthesis|alleles?|genotypes?|phenotypes?|mitosis|meiosis|molarity|stoichiometry|enthalpy|entropy|thermodynamics|quantum|relativity|subatomic|quark|boson|neutrino|lepton|hadron|fission|fusion reactor|pokemon|pokémon|minecraft|fortnite|video game|movie|film|tv show|television|netflix|actor|actress|singer|band|album|song|anime|manga|celebrity|brand|company|ospf|midi|android \d|sql keyword|fermat|language isolate|north korea|israel|palestine|gaza|ukraine war|blessed)\b/i;

const VALID_TOPICS = new Set([
  'add','sub','mul','frac','pat','word','vow','dig',
  'sci','geo','nat','scioly','moems','nlmc','invent',
  'explora','rsm','meas','gram','kang'
]);

const TOPIC_VIS = {
  geo: '🗺️', nat: '🌍', sci: '🔬', scioly: '🏅',
  moems: '🏆', nlmc: '🔢', invent: '💡', explora: '🚀',
  rsm: '🧠', gram: '✏️', kang: '🦘', add: '➕',
  sub: '➖', mul: '✖️', frac: '🍕', pat: '🔷',
  word: '🔤', vow: '🅰️', dig: '🗣️', meas: '⚖️'
};

function decodeHtml(str) {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&deg;/g, '°')
    .replace(/&eacute;/g, 'é')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&minus;/g, '−')
    .replace(/&times;/g, '×')
    .replace(/&divide;/g, '÷')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function isKidSafe(text) {
  return Boolean(text) && !UNSAFE_RE.test(text);
}

function classifyMinGrade(prompt, answer, baseMin) {
  const txt = `${prompt} ${answer}`.toLowerCase();
  if (/\b(chemical symbol|atomic number|si unit|noble gas|element|periodic table|fahrenheit|celsius|kelvin|peninsula|archipelago|strait|meridian|latitude|longitude|molecule|compound|photosynthesis|evaporation|condensation|algorithm|binary|byte|cpu|ram|protocol|http|polygon|isosceles|hypotenuse|denominator|numerator|perimeter|equivalent)\b/.test(txt)) {
    return Math.max(4, baseMin);
  }
  if (/\b(capital|continent|ocean|planet|solar system|mammal|reptile|amphibian|chlorophyll|oxygen|carbon dioxide|gravity|magnet|eclipse|volcano|earthquake|fossils?|habitat|ecosystem|equator|hemisphere|desert|rainforest)\b/.test(txt)) {
    return Math.max(2, baseMin);
  }
  return baseMin;
}

function makeFingerprint(topic, prompt, answer) {
  const norm = `${topic}|${String(prompt).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}|${String(answer).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;
  return crypto.createHash('sha256').update(norm).digest('hex').slice(0, 32);
}

function normalizeQuestion(raw) {
  const topic = String(raw.topic || '').trim();
  if (!VALID_TOPICS.has(topic)) return null;
  const prompt = decodeHtml(raw.prompt);
  const answer = decodeHtml(raw.answer);
  const rawOpts = Array.isArray(raw.options) ? raw.options.map(decodeHtml).filter(Boolean) : [];
  const uniqOpts = [...new Set([answer, ...rawOpts])].slice(0, topic === 'kang' ? 5 : 4);
  if (!prompt || prompt.length < 12 || prompt.length > 240) return null;
  if (!answer || answer.length > 70) return null;
  if (uniqOpts.length < 3) return null;
  if (uniqOpts.some(o => o.length > 70)) return null;
  // Avoid weird "is NOT" or "was NOT" questions for younger kids unless explicitly curated
  const lesson = decodeHtml(raw.lesson || `Great thinking! The answer is ${answer}.`).slice(0, 320);
  if (!isKidSafe(`${prompt} ${uniqOpts.join(' ')} ${lesson}`)) return null;

  const baseMin = Math.max(0, Math.min(5, Number(raw.min_grade ?? 2)));
  const minG = raw.keepGrade ? baseMin : classifyMinGrade(prompt, answer, baseMin);
  const maxG = Math.max(minG, Math.min(5, Number(raw.max_grade ?? 5)));
  const diff = Math.max(1, Math.min(5, Number(raw.difficulty ?? (minG >= 4 ? 4 : minG >= 3 ? 3 : 2))));
  const emoji = raw.emoji || TOPIC_VIS[topic] || '✨';
  const visual = raw.visual || `<span class="big">${emoji}</span>`;

  return {
    topic,
    min_grade: minG,
    max_grade: maxG,
    prompt,
    visual,
    answer,
    options: shuffle(uniqOpts),
    lesson,
    source: String(raw.source || 'crawler').slice(0, 40),
    source_url: raw.source_url ? String(raw.source_url).slice(0, 240) : null,
    difficulty: diff,
    fingerprint: makeFingerprint(topic, prompt, answer),
    active: true,
    refreshed_at: new Date().toISOString()
  };
}

async function fetchJson(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 14000);
  try {
    const res = await fetch(url, {
      ...opts,
      signal: ctrl.signal,
      headers: { 'User-Agent': 'LearnQuest-DailyQuizRefresh/1.0 (K-5 educational app)', ...(opts.headers || {}) }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- Source 1: CountriesNow (world capitals & reverse lookup) ---------- */
const WELL_KNOWN_COUNTRIES = new Set([
  'United States','Canada','Mexico','Brazil','Argentina','Chile','Peru','Colombia',
  'United Kingdom','France','Germany','Italy','Spain','Portugal','Netherlands','Belgium',
  'Switzerland','Austria','Norway','Sweden','Finland','Denmark','Poland','Greece','Ireland',
  'Czech Republic','Hungary','Ukraine','Romania','Iceland','Turkey','Egypt','Morocco',
  'Kenya','Nigeria','South Africa','Ethiopia','Ghana','Tanzania','India','China','Japan',
  'South Korea','Thailand','Vietnam','Indonesia','Philippines','Malaysia','Singapore',
  'Australia','New Zealand','Saudi Arabia','United Arab Emirates','Israel','Jordan','Nepal',
  'Sri Lanka','Pakistan','Bangladesh','Madagascar','Cuba','Jamaica','Panama','Costa Rica'
]);

async function crawlCountriesNow() {
  const data = await fetchJson('https://countriesnow.space/api/v0.1/countries/capital');
  const list = Array.isArray(data?.data) ? data.data : [];
  const valid = list.filter(c =>
    c && c.name && c.capital &&
    c.capital.length >= 3 && c.capital.length <= 24 &&
    WELL_KNOWN_COUNTRIES.has(c.name) &&
    isKidSafe(c.name) && isKidSafe(c.capital)
  );
  if (valid.length < 10) return [];
  const picks = shuffle(valid).slice(0, 24);
  const out = [];
  for (let i = 0; i < picks.length; i++) {
    const c = picks[i];
    const peers = valid.filter(x => x.name !== c.name && x.capital !== c.capital);
    if (i % 2 === 0) {
      const distractors = shuffle(peers).slice(0, 3).map(x => x.capital);
      out.push(normalizeQuestion({
        topic: 'geo',
        min_grade: 3,
        max_grade: 5,
        keepGrade: true,
        prompt: `What is the capital city of ${c.name}?`,
        emoji: '🏛️',
        answer: c.capital,
        options: [c.capital, ...distractors],
        lesson: `${c.capital} is the capital city of ${c.name}!`,
        source: 'countriesnow',
        source_url: 'https://countriesnow.space',
        difficulty: 3
      }));
    } else {
      const distractors = shuffle(peers).slice(0, 3).map(x => x.name);
      out.push(normalizeQuestion({
        topic: 'geo',
        min_grade: 3,
        max_grade: 5,
        keepGrade: true,
        prompt: `${c.capital} is the capital city of which country?`,
        emoji: '🗺️',
        answer: c.name,
        options: [c.name, ...distractors],
        lesson: `${c.capital} is the capital of ${c.name}!`,
        source: 'countriesnow',
        source_url: 'https://countriesnow.space',
        difficulty: 3
      }));
    }
  }
  return out.filter(Boolean);
}

/* ---------- Source 2: Datamuse (fresh K-5 vocabulary synonyms & antonyms) ---------- */
const VOCAB_SEEDS = [
  ['happy', 1, 'syn'], ['big', 1, 'syn'], ['tiny', 1, 'syn'], ['fast', 1, 'syn'],
  ['brave', 2, 'syn'], ['kind', 2, 'syn'], ['clever', 2, 'syn'], ['quiet', 2, 'syn'],
  ['bright', 2, 'syn'], ['gentle', 3, 'syn'], ['ancient', 3, 'syn'], ['curious', 3, 'syn'],
  ['discover', 4, 'syn'], ['create', 4, 'syn'], ['explore', 3, 'syn'], ['protect', 4, 'syn'],
  ['hot', 1, 'ant'], ['loud', 1, 'ant'], ['early', 2, 'ant'], ['empty', 2, 'ant'],
  ['strong', 2, 'ant'], ['smooth', 2, 'ant'], ['brave', 3, 'ant'], ['polite', 3, 'ant']
];
const DISTRACTOR_WORDS = [
  'sleepy','rainy','wooden','purple','salty','square','frozen','noisy','muddy','plastic',
  'curvy','tiny','silver','fuzzy','sticky','hollow','crowded','heavy','sunny','dusty',
  'bouncy','whisper','blanket','garden','river','pebble','lantern','window','bridge','pillow'
];

async function crawlDatamuseVocab() {
  const picks = shuffle(VOCAB_SEEDS).slice(0, 14);
  const out = [];
  for (const [word, minG, mode] of picks) {
    try {
      const param = mode === 'ant' ? `rel_ant=${word}` : `rel_syn=${word}`;
      const list = await fetchJson(`https://api.datamuse.com/words?${param}&max=10`);
      const good = (Array.isArray(list) ? list : [])
        .map(x => String(x.word || '').toLowerCase())
        .filter(w => /^[a-z]{3,11}$/.test(w) && w !== word && !w.includes(word) && !word.includes(w) && isKidSafe(w));
      if (!good.length) continue;
      const ans = good[0];
      const badSet = new Set([word, ...good]);
      const distractors = shuffle(DISTRACTOR_WORDS.filter(d => !badSet.has(d))).slice(0, 3);
      if (distractors.length < 3) continue;
      const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
      const isAnt = mode === 'ant';
      out.push(normalizeQuestion({
        topic: 'gram',
        min_grade: minG,
        max_grade: Math.min(5, minG + 2),
        keepGrade: true,
        prompt: isAnt
          ? `Which word means the OPPOSITE of "${word}"?`
          : `Which word means almost the SAME as "${word}"?`,
        emoji: isAnt ? '↔️' : '✏️',
        answer: cap(ans),
        options: [cap(ans), ...distractors.map(cap)],
        lesson: isAnt
          ? `"${cap(ans)}" is an antonym (opposite) of "${word}"!`
          : `"${cap(ans)}" is a synonym (similar word) for "${word}"!`,
        source: 'datamuse',
        source_url: 'https://www.datamuse.com/api/',
        difficulty: Math.min(4, minG + 1)
      }));
    } catch (err) {
      console.warn(`datamuse word=${word} warn:`, err.message);
    }
  }
  return out.filter(Boolean);
}

/* ---------- Source 3: Open Trivia DB (5.5s spacing respects rate limit) ---------- */
async function crawlOpenTdb() {
  const configs = [
    { cat: 17, topic: 'sci',     diff: 'easy',   minG: 3, maxG: 5, amount: 15 },
    { cat: 27, topic: 'nat',     diff: 'easy',   minG: 2, maxG: 5, amount: 12 },
    { cat: 22, topic: 'geo',     diff: 'easy',   minG: 2, maxG: 5, amount: 12 },
    { cat: 18, topic: 'explora', diff: 'easy',   minG: 3, maxG: 5, amount: 10 },
    { cat: 19, topic: 'rsm',     diff: 'easy',   minG: 3, maxG: 5, amount: 8  }
  ];
  const out = [];
  for (let i = 0; i < configs.length; i++) {
    const cfg = configs[i];
    if (i > 0) await new Promise(r => setTimeout(r, 5500)); // OpenTDB allows 1 req / 5s per IP
    try {
      const url = `https://opentdb.com/api.php?amount=${cfg.amount}&category=${cfg.cat}&difficulty=${cfg.diff}&type=multiple`;
      const data = await fetchJson(url);
      const list = Array.isArray(data?.results) ? data.results : [];
      for (const r of list) {
        const ans = decodeHtml(r.correct_answer);
        const inc = (r.incorrect_answers || []).map(decodeHtml);
        out.push(normalizeQuestion({
          topic: cfg.topic,
          min_grade: cfg.minG,
          max_grade: cfg.maxG,
          prompt: r.question,
          answer: ans,
          options: [ans, ...inc],
          lesson: `Daily Web Explorer fact: ${ans}!`,
          source: 'opentdb',
          source_url: 'https://opentdb.com',
          difficulty: cfg.minG >= 4 ? 4 : 3
        }));
      }
    } catch (err) {
      console.warn(`opentdb cat=${cfg.cat} warn:`, err.message);
    }
  }
  return out.filter(Boolean);
}

/* ---------- Source 4: The Trivia API v2 ---------- */
async function crawlTriviaApi() {
  const configs = [
    { cat: 'science',   topic: 'sci', minG: 3, maxG: 5, diff: 'easy', limit: 15 },
    { cat: 'geography', topic: 'geo', minG: 2, maxG: 5, diff: 'easy', limit: 15 }
  ];
  const out = [];
  for (const cfg of configs) {
    try {
      const url = `https://the-trivia-api.com/v2/questions?limit=${cfg.limit}&categories=${cfg.cat}&difficulties=${cfg.diff}`;
      const list = await fetchJson(url);
      if (!Array.isArray(list)) continue;
      for (const r of list) {
        const prompt = r?.question?.text || '';
        const ans = r?.correctAnswer || '';
        const inc = Array.isArray(r?.incorrectAnswers) ? r.incorrectAnswers : [];
        if (!prompt || !ans || inc.length < 3) continue;
        out.push(normalizeQuestion({
          topic: cfg.topic,
          min_grade: cfg.minG,
          max_grade: cfg.maxG,
          prompt,
          answer: ans,
          options: [ans, ...inc],
          lesson: `Fresh daily discovery! The correct answer is ${ans}.`,
          source: 'trivia_api',
          source_url: 'https://the-trivia-api.com',
          difficulty: cfg.minG >= 4 ? 4 : 3
        }));
      }
    } catch (err) {
      console.warn(`trivia-api cat=${cfg.cat} warn:`, err.message);
    }
  }
  return out.filter(Boolean);
}

/* ---------- Source 5: Optional AI LLM Generator (Gemini or OpenAI) ---------- */
const AI_PROMPT = `Generate 20 brand-new, factually accurate, fun, kid-safe multiple-choice questions for elementary students (Grades K-5).
Cover a balanced mix of these LearnQuest topic codes:
scioly (Science Olympiad K-5), moems (Elementary math Olympiad word problems), nlmc (Noetic Learning Math Contest), invent (Invention Convention & engineering design), explora (ExploraVision future STEM tech), gram (Grammar & vocabulary), geo (US states, capitals, landmarks, continents), nat (animals, plants, birds, oceans, planets).

Return ONLY a valid JSON array (no markdown fences) where each object has:
{
  "topic": "one of the codes above",
  "min_grade": integer 0..5,
  "max_grade": integer min_grade..5,
  "difficulty": integer 1..5,
  "emoji": "1 fitting emoji",
  "prompt": "clear age-appropriate question",
  "answer": "exact right choice string",
  "options": ["answer", "plausible wrong 1", "plausible wrong 2", "plausible wrong 3"],
  "lesson": "short encouraging 1-2 sentence explanation for kids"
}
Double check every math answer and factual answer carefully. Never repeat cliché textbook questions.`;

async function generateWithAI() {
  if (GEMINI_API_KEY) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const res = await fetchJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: AI_PROMPT }] }],
          generationConfig: { temperature: 0.9, responseMimeType: 'application/json' }
        })
      });
      const text = res?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const arr = JSON.parse(text.replace(/```json|```/g, '').trim());
      if (Array.isArray(arr)) {
        return arr.map(q => normalizeQuestion({ ...q, keepGrade: true, source: 'ai_gemini', source_url: null })).filter(Boolean);
      }
    } catch (err) {
      console.warn('Gemini AI generation warn:', err.message);
    }
  }
  if (OPENAI_API_KEY) {
    try {
      const res = await fetchJson('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.9,
          messages: [
            { role: 'system', content: 'You are an elementary K-5 teacher writing verified, kid-safe JSON quiz questions.' },
            { role: 'user', content: AI_PROMPT }
          ]
        })
      });
      const text = res?.choices?.[0]?.message?.content || '[]';
      const arr = JSON.parse(text.replace(/```json|```/g, '').trim());
      if (Array.isArray(arr)) {
        return arr.map(q => normalizeQuestion({ ...q, keepGrade: true, source: 'ai_openai', source_url: null })).filter(Boolean);
      }
    } catch (err) {
      console.warn('OpenAI generation warn:', err.message);
    }
  }
  return [];
}

async function pushToSupabase(rows, summary) {
  if (!SERVICE_KEY) {
    console.log('No SUPABASE_SERVICE_ROLE_KEY provided — skipping direct DB upload (dry run).');
    return { inserted: 0, skipped: rows.length };
  }
  const headers = {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=ignore-duplicates,return=representation'
  };
  let inserted = 0;
  for (let i = 0; i < rows.length; i += 50) {
    const chunk = rows.slice(i, i + 50);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/question_bank?on_conflict=fingerprint`, {
      method: 'POST',
      headers,
      body: JSON.stringify(chunk)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Supabase insert failed (${res.status}): ${txt}`);
    }
    const created = await res.json();
    inserted += Array.isArray(created) ? created.length : 0;
  }
  const logRes = await fetch(`${SUPABASE_URL}/rest/v1/question_refresh_runs`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      source: summary.sources.join(','),
      fetched_count: rows.length,
      inserted_count: inserted,
      skipped_count: Math.max(0, rows.length - inserted),
      status: summary.status,
      note: summary.note
    })
  });
  if (!logRes.ok) console.warn('Could not write question_refresh_runs row:', logRes.status);
  return { inserted, skipped: Math.max(0, rows.length - inserted) };
}

async function main() {
  const sources = [];
  const buckets = [];
  const errors = [];

  for (const [name, fn] of [
    ['countriesnow', crawlCountriesNow],
    ['datamuse', crawlDatamuseVocab],
    ['opentdb', crawlOpenTdb],
    ['trivia_api', crawlTriviaApi],
    ['ai_llm', generateWithAI]
  ]) {
    try {
      const got = await fn();
      console.log(`[${name}] valid=${got.length}`);
      if (got.length > 0) {
        sources.push(name === 'ai_llm' ? (GEMINI_API_KEY ? 'ai_gemini' : 'ai_openai') : name);
        buckets.push(...got);
      }
    } catch (err) {
      console.warn(`[${name}] ERROR:`, err.message);
      errors.push(`${name}: ${err.message}`);
    }
  }

  const seen = new Set();
  const deduped = [];
  for (const q of buckets) {
    if (seen.has(q.fingerprint)) continue;
    seen.add(q.fingerprint);
    deduped.push(q);
  }
  console.log(`Total deduped kid-safe questions: ${deduped.length}`);

  if (DUMP_PATH) {
    fs.writeFileSync(DUMP_PATH, JSON.stringify(deduped, null, 2));
    console.log(`Wrote ${deduped.length} questions to ${DUMP_PATH}`);
  }

  const aiNote = (GEMINI_API_KEY || OPENAI_API_KEY)
    ? 'AI generation active'
    : 'Public web crawl mode (add GEMINI_API_KEY or OPENAI_API_KEY secret to enable LLM question generation)';

  const summary = {
    sources: sources.length ? sources : ['none'],
    status: errors.length && !deduped.length ? 'error' : errors.length ? 'partial' : 'ok',
    note: errors.length ? `${aiNote}; warnings: ${errors.join(' | ')}` : aiNote
  };

  const result = await pushToSupabase(deduped, summary);
  console.log('Refresh complete:', { ...summary, fetched: deduped.length, ...result });
}

main().catch(err => {
  console.error('Fatal refresh error:', err);
  process.exit(1);
});
