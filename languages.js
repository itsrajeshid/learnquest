/* ============================================================================
 * LearnQuest · World Languages (Spanish, French, Mandarin)
 * Daily 5-word learning deck + cumulative spaced review quiz + mastery memory.
 *
 * Rules:
 *  - Each day unlocks EXACTLY 5 new everyday words per language.
 *  - Kids learn today's 5 words first (with audio Listen + example sentence).
 *  - Quizzes test ONLY today's words PLUS words learned on previous days
 *    (never words the child hasn't unlocked/learned yet).
 *  - Points (XP) and coins scale directly with the number of questions right,
 *    with a bonus for perfect scores, saved inside S.lang (auto-synced to
 *    Supabase profiles.progress JSONB with zero DB schema changes).
 * ============================================================================ */
(function (window) {
  'use strict';

  const WORDS_PER_DAY = 5;
  const XP_PER_RIGHT = 10;
  const COINS_PER_RIGHT = 3;
  const PERFECT_XP = 15;
  const PERFECT_COINS = 5;

  // Format: [id, cat, emoji, target, pronunciation, english, exampleTarget, exampleEnglish]
  const LANGS = {
    es: {
      code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', speech: 'es-ES',
      accent: '#d97757', soft: '#fdf0ea', tagline: 'Spoken by 500M+ people across Spain and the Americas!',
      words: [
        // Day 1 · Everyday Greetings
        ['es-01','Greetings','👋','Hola','OH-lah','Hello','¡Hola, amigo!','Hello, friend!'],
        ['es-02','Greetings','🙏','Gracias','GRAH-see-ahs','Thank you','Muchas gracias.','Thank you very much.'],
        ['es-03','Greetings','😊','Por favor','por fah-VOR','Please','Agua, por favor.','Water, please.'],
        ['es-04','Greetings','👋','Adiós','ah-dee-OHS','Goodbye','¡Adiós, hasta mañana!','Goodbye, see you tomorrow!'],
        ['es-05','Greetings','👍','Sí / No','see / no','Yes / No','Sí, me gusta.','Yes, I like it.'],
        // Day 2 · Family & Friends
        ['es-06','Family','👩','Mamá','mah-MAH','Mom','Mi mamá es amable.','My mom is kind.'],
        ['es-07','Family','👨','Papá','pah-PAH','Dad','Mi papá cocina bien.','My dad cooks well.'],
        ['es-08','Family','🤝','Amigo','ah-MEE-goh','Friend','Es mi mejor amigo.','He is my best friend.'],
        ['es-09','Family','👦','Hermano','ehr-MAH-noh','Brother','Mi hermano juega fútbol.','My brother plays soccer.'],
        ['es-10','Family','👧','Hermana','ehr-MAH-nah','Sister','Mi hermana lee libros.','My sister reads books.'],
        // Day 3 · Everyday Food & Drink
        ['es-11','Food','💧','Agua','AH-gwah','Water','Quiero agua fría.','I want cold water.'],
        ['es-12','Food','🥛','Leche','LEH-cheh','Milk','Bebo leche en el desayuno.','I drink milk at breakfast.'],
        ['es-13','Food','🍞','Pan','pahn','Bread','El pan está rico.','The bread is tasty.'],
        ['es-14','Food','🍎','Manzana','mahn-SAH-nah','Apple','Una manzana roja.','A red apple.'],
        ['es-15','Food','🍌','Plátano','PLAH-tah-noh','Banana','Me gusta el plátano.','I like bananas.'],
        // Day 4 · Numbers 1–5
        ['es-16','Numbers','1️⃣','Uno','OO-noh','One','Tengo un perro.','I have one dog.'],
        ['es-17','Numbers','2️⃣','Dos','dohs','Two','Dos ojos brillantes.','Two bright eyes.'],
        ['es-18','Numbers','3️⃣','Tres','trehs','Three','Tres gatos pequeños.','Three small cats.'],
        ['es-19','Numbers','4️⃣','Cuatro','KWAH-troh','Four','Cuatro estaciones.','Four seasons.'],
        ['es-20','Numbers','5️⃣','Cinco','SEEN-koh','Five','Cinco dedos en mi mano.','Five fingers on my hand.'],
        // Day 5 · Colors
        ['es-21','Colors','🔴','Rojo','ROH-hoh','Red','La flor es roja.','The flower is red.'],
        ['es-22','Colors','🔵','Azul','ah-SOOL','Blue','El cielo es azul.','The sky is blue.'],
        ['es-23','Colors','🟢','Verde','BEHR-deh','Green','La rana es verde.','The frog is green.'],
        ['es-24','Colors','🟡','Amarillo','ah-mah-REE-yoh','Yellow','El sol es amarillo.','The sun is yellow.'],
        ['es-25','Colors','⚪','Blanco','BLAHN-koh','White','La nieve es blanca.','The snow is white.'],
        // Day 6 · Home & Day-to-Day
        ['es-26','Home','🏠','Casa','KAH-sah','House','Mi casa es acogedora.','My house is cozy.'],
        ['es-27','Home','🚪','Puerta','PWEHR-tah','Door','Abre la puerta.','Open the door.'],
        ['es-28','Home','🪟','Ventana','behn-TAH-nah','Window','Mira por la ventana.','Look out the window.'],
        ['es-29','Home','🪑','Silla','SEE-yah','Chair','Siéntate en la silla.','Sit on the chair.'],
        ['es-30','Home','🛏️','Cama','KAH-mah','Bed','Hora de ir a la cama.','Time to go to bed.'],
        // Day 7 · School & Learning
        ['es-31','School','📖','Libro','LEE-broh','Book','Este libro es divertido.','This book is fun.'],
        ['es-32','School','✏️','Lápiz','LAH-pees','Pencil','Necesito un lápiz.','I need a pencil.'],
        ['es-33','School','🏫','Escuela','ehs-KWEH-lah','School','Voy a la escuela.','I go to school.'],
        ['es-34','School','👩‍🏫','Maestra','mah-EHS-trah','Teacher','La maestra explica bien.','The teacher explains well.'],
        ['es-35','School','🎒','Mochila','moh-CHEE-lah','Backpack','Mi mochila es azul.','My backpack is blue.'],
        // Day 8 · Animals & Nature
        ['es-36','Animals','🐶','Perro','PEH-rroh','Dog','El perro corre rápido.','The dog runs fast.'],
        ['es-37','Animals','🐱','Gato','GAH-toh','Cat','El gato duerme mucho.','The cat sleeps a lot.'],
        ['es-38','Animals','🐦','Pájaro','PAH-hah-roh','Bird','El pájaro canta.','The bird sings.'],
        ['es-39','Nature','☀️','Sol','sohl','Sun','Hoy brilla el sol.','Today the sun shines.'],
        ['es-40','Nature','🌙','Luna','LOO-nah','Moon','La luna es redonda.','The moon is round.']
      ]
    },
    fr: {
      code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', speech: 'fr-FR',
      accent: '#5c7cd6', soft: '#eef2fc', tagline: 'A cheerful language spoken on five continents!',
      words: [
        // Day 1 · Everyday Greetings
        ['fr-01','Greetings','👋','Bonjour','bohn-ZHOOR','Hello / Good day','Bonjour, comment vas-tu ?','Hello, how are you?'],
        ['fr-02','Greetings','🙏','Merci','mehr-SEE','Thank you','Merci beaucoup !','Thank you very much!'],
        ['fr-03','Greetings','😊',"S'il te plaît",'seel tuh PLEH','Please',"Un jus, s'il te plaît.",'A juice, please.'],
        ['fr-04','Greetings','👋','Au revoir','oh ruh-VWAHR','Goodbye','Au revoir, à demain !','Goodbye, see you tomorrow!'],
        ['fr-05','Greetings','👍','Oui / Non','wee / nohn','Yes / No',"Oui, c'est super !",'Yes, that is great!'],
        // Day 2 · Family & Friends
        ['fr-06','Family','👩','Maman','mah-MAHN','Mom','Maman lit une histoire.','Mom reads a story.'],
        ['fr-07','Family','👨','Papa','pah-PAH','Dad','Papa prépare le dîner.','Dad makes dinner.'],
        ['fr-08','Family','🤝','Ami','ah-MEE','Friend','C’est mon bon ami.','That is my good friend.'],
        ['fr-09','Family','👦','Frère','frehr','Brother','Mon frère aime dessiner.','My brother likes to draw.'],
        ['fr-10','Family','👧','Sœur','sur','Sister','Ma sœur chante bien.','My sister sings well.'],
        // Day 3 · Everyday Food & Drink
        ['fr-11','Food','💧','Eau','oh','Water',"Je voudrais de l'eau.",'I would like some water.'],
        ['fr-12','Food','🥛','Lait','leh','Milk','Un verre de lait.','A glass of milk.'],
        ['fr-13','Food','🍞','Pain','pahn','Bread','Le pain est chaud.','The bread is warm.'],
        ['fr-14','Food','🍎','Pomme','pohm','Apple','Une pomme croquante.','A crunchy apple.'],
        ['fr-15','Food','🧀','Fromage','froh-MAHZH','Cheese',"J'aime le fromage.",'I like cheese.'],
        // Day 4 · Numbers 1–5
        ['fr-16','Numbers','1️⃣','Un','uhn','One','Un petit oiseau.','One little bird.'],
        ['fr-17','Numbers','2️⃣','Deux','duh','Two','Deux mains.','Two hands.'],
        ['fr-18','Numbers','3️⃣','Trois','trwah','Three','Trois étoiles.','Three stars.'],
        ['fr-19','Numbers','4️⃣','Quatre','KAH-truh','Four','Quatre saisons.','Four seasons.'],
        ['fr-20','Numbers','5️⃣','Cinq','sank','Five','Cinq minutes !','Five minutes!'],
        // Day 5 · Colors
        ['fr-21','Colors','🔴','Rouge','roozh','Red','Un vélo rouge.','A red bicycle.'],
        ['fr-22','Colors','🔵','Bleu','bluh','Blue','La mer est bleue.','The sea is blue.'],
        ['fr-23','Colors','🟢','Vert','vehr','Green',"L'herbe est verte.",'The grass is green.'],
        ['fr-24','Colors','🟡','Jaune','zhohn','Yellow','Un canard jaune.','A yellow duck.'],
        ['fr-25','Colors','⚪','Blanc','blahn','White','Un nuage blanc.','A white cloud.'],
        // Day 6 · Home & Day-to-Day
        ['fr-26','Home','🏠','Maison','meh-ZOHN','House','Voici ma maison.','Here is my house.'],
        ['fr-27','Home','🚪','Porte','port','Door','Ferme la porte.','Close the door.'],
        ['fr-28','Home','🪟','Fenêtre','fuh-NEH-truh','Window','Ouvre la fenêtre.','Open the window.'],
        ['fr-29','Home','🪑','Chaise','shehz','Chair','Une grande chaise.','A big chair.'],
        ['fr-30','Home','🛏️','Lit','lee','Bed','Mon lit est doux.','My bed is soft.'],
        // Day 7 · School & Learning
        ['fr-31','School','📖','Livre','LEE-vruh','Book','Un livre amusant.','A fun book.'],
        ['fr-32','School','✏️','Crayon','kreh-YOHN','Pencil','Mon crayon est jaune.','My pencil is yellow.'],
        ['fr-33','School','🏫','École','eh-KOHL','School',"J'adore mon école.",'I love my school.'],
        ['fr-34','School','👩‍🏫','Professeur','proh-feh-SUR','Teacher','Merci au professeur.','Thank you to the teacher.'],
        ['fr-35','School','🎒','Sac','sak','Bag / Backpack','Mon sac est prêt.','My bag is ready.'],
        // Day 8 · Animals & Nature
        ['fr-36','Animals','🐶','Chien','shee-AHN','Dog','Le chien est joyeux.','The dog is happy.'],
        ['fr-37','Animals','🐱','Chat','shah','Cat','Le chat ronronne.','The cat purrs.'],
        ['fr-38','Animals','🐦','Oiseau','wah-ZOH','Bird',"L'oiseau vole haut.",'The bird flies high.'],
        ['fr-39','Nature','☀️','Soleil','soh-LAY','Sun','Il y a du soleil.','It is sunny.'],
        ['fr-40','Nature','🌙','Lune','loon','Moon','La lune brille.','The moon shines.']
      ]
    },
    zh: {
      code: 'zh', name: 'Mandarin', native: '中文', flag: '🇨🇳', speech: 'zh-CN',
      accent: '#3f9d8f', soft: '#ebf6f4', tagline: 'Discover everyday Mandarin with Hanzi & easy Pinyin!',
      words: [
        // Day 1 · Everyday Greetings
        ['zh-01','Greetings','👋','你好','nǐ hǎo (nee HOW)','Hello','你好，朋友！','Hello, friend!'],
        ['zh-02','Greetings','🙏','谢谢','xiè xie (shyeh-shyeh)','Thank you','非常谢谢你！','Thank you very much!'],
        ['zh-03','Greetings','😊','请','qǐng (cheeng)','Please','请进！','Please come in!'],
        ['zh-04','Greetings','👋','再见','zài jiàn (zeye jyen)','Goodbye','再见，明天见！','Goodbye, see you tomorrow!'],
        ['zh-05','Greetings','👍','对不起','duì bù qǐ (dway boo chee)','Sorry / Excuse me','对不起，没关系。','Sorry — no problem.'],
        // Day 2 · Family & Friends
        ['zh-06','Family','👩','妈妈','mā ma (MAH-mah)','Mom','我爱我的妈妈。','I love my mom.'],
        ['zh-07','Family','👨','爸爸','bà ba (BAH-bah)','Dad','爸爸在看书。','Dad is reading a book.'],
        ['zh-08','Family','🤝','朋友','péng you (PUNG-yoh)','Friend','你是我的好朋友。','You are my good friend.'],
        ['zh-09','Family','👦','哥哥','gē ge (GUH-guh)','Older brother','哥哥会下棋。','Older brother plays chess.'],
        ['zh-10','Family','👧','妹妹','mèi mei (MAY-may)','Little sister','妹妹在画画。','Little sister is drawing.'],
        // Day 3 · Everyday Food & Drink
        ['zh-11','Food','💧','水','shuǐ (shway)','Water','请给我一杯水。','Please give me a cup of water.'],
        ['zh-12','Food','🥛','牛奶','niú nǎi (nyoh NYE)','Milk','早上喝牛奶。','Drink milk in the morning.'],
        ['zh-13','Food','🍚','米饭','mǐ fàn (mee FAHN)','Rice','我喜欢吃米饭。','I like eating rice.'],
        ['zh-14','Food','🍎','苹果','píng guǒ (peeng GWOH)','Apple','一个红苹果。','One red apple.'],
        ['zh-15','Food','🍵','茶','chá (chah)','Tea','爷爷喜欢喝茶。','Grandpa likes drinking tea.'],
        // Day 4 · Numbers 1–5
        ['zh-16','Numbers','1️⃣','一','yī (ee)','One','一颗星星。','One star.'],
        ['zh-17','Numbers','2️⃣','二','èr (ar)','Two','两个苹果。','Two apples.'],
        ['zh-18','Numbers','3️⃣','三','sān (sahn)','Three','三只小猫。','Three kittens.'],
        ['zh-19','Numbers','4️⃣','四','sì (suh)','Four','四个季节。','Four seasons.'],
        ['zh-20','Numbers','5️⃣','五','wǔ (woo)','Five','五个手指。','Five fingers.'],
        // Day 5 · Colors
        ['zh-21','Colors','🔴','红色','hóng sè (hohng suh)','Red','花是红色的。','The flower is red.'],
        ['zh-22','Colors','🔵','蓝色','lán sè (lahn suh)','Blue','天空是蓝色的。','The sky is blue.'],
        ['zh-23','Colors','🟢','绿色','lǜ sè (lwee suh)','Green','青蛙是绿色的。','The frog is green.'],
        ['zh-24','Colors','🟡','黄色','huáng sè (hwahng suh)','Yellow','香蕉是黄色的。','The banana is yellow.'],
        ['zh-25','Colors','⚪','白色','bái sè (bye suh)','White','云朵是白色的。','The cloud is white.'],
        // Day 6 · Home & Day-to-Day
        ['zh-26','Home','🏠','家','jiā (jyah)','Home','我爱我的家。','I love my home.'],
        ['zh-27','Home','🚪','门','mén (men)','Door','请关门。','Please close the door.'],
        ['zh-28','Home','🪟','窗户','chuāng hu (chwahng hoo)','Window','打开窗户。','Open the window.'],
        ['zh-29','Home','🪑','椅子','yǐ zi (yee dzuh)','Chair','请坐椅子。','Please sit on the chair.'],
        ['zh-30','Home','🛏️','床','chuáng (chwahng)','Bed','该上床睡觉了。','Time to go to bed.'],
        // Day 7 · School & Learning
        ['zh-31','School','📖','书','shū (shoo)','Book','我喜欢读这本书。','I like reading this book.'],
        ['zh-32','School','✏️','铅笔','qiān bǐ (chyen bee)','Pencil','这是我的铅笔。','This is my pencil.'],
        ['zh-33','School','🏫','学校','xué xiào (shweh shyow)','School','我去学校学习。','I go to school to learn.'],
        ['zh-34','School','👩‍🏫','老师','lǎo shī (low shur)','Teacher','老师早安！','Good morning, teacher!'],
        ['zh-35','School','🎒','书包','shū bāo (shoo bow)','Backpack','我的书包很轻。','My backpack is light.'],
        // Day 8 · Animals & Nature
        ['zh-36','Animals','🐶','狗','gǒu (goh)','Dog','小狗在跑。','The puppy is running.'],
        ['zh-37','Animals','🐱','猫','māo (mow)','Cat','小猫很可爱。','The kitten is cute.'],
        ['zh-38','Animals','🐼','熊猫','xióng māo (shyong mow)','Panda','熊猫喜欢吃竹子。','Pandas like eating bamboo.'],
        ['zh-39','Nature','☀️','太阳','tài yáng (tye yahng)','Sun','太阳出来了。','The sun came out.'],
        ['zh-40','Nature','🌙','月亮','yuè liang (yweh lyahng)','Moon','今晚的月亮很圆。','The moon is round tonight.']
      ]
    }
  };

  let L_UI = { code: null, view: 'hub', idx: 0, quiz: null };

  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const _shuf = a => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  function todayKey(dateObj) {
    const d = dateObj || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function ensureStore(code) {
    if (typeof S === 'undefined' || !S) return { days: {}, learned: {}, streak: 0, lastQuizDay: null, quizzes: 0, totPts: 0 };
    S.lang = S.lang && typeof S.lang === 'object' ? S.lang : {};
    if (!code) return S.lang;
    const st = S.lang[code] = S.lang[code] && typeof S.lang[code] === 'object' ? S.lang[code] : {};
    st.days = st.days && typeof st.days === 'object' ? st.days : {};
    st.learned = st.learned && typeof st.learned === 'object' ? st.learned : {};
    st.streak = Number(st.streak) || 0;
    st.lastQuizDay = st.lastQuizDay || null;
    st.quizzes = Number(st.quizzes) || 0;
    st.totPts = Number(st.totPts) || 0;
    return st;
  }

  function wordById(code, id) {
    const L = LANGS[code];
    if (!L) return null;
    return L.words.find(w => w[0] === id) || null;
  }

  function unlockedIds(code) {
    const st = ensureStore(code);
    const set = new Set();
    Object.values(st.days).forEach(arr => {
      if (Array.isArray(arr)) arr.forEach(id => set.add(id));
    });
    return [...set];
  }

  function ensureTodayBatch(code, dayKeyOverride) {
    const L = LANGS[code];
    if (!L) return [];
    const st = ensureStore(code);
    const today = dayKeyOverride || todayKey();
    if (Array.isArray(st.days[today]) && st.days[today].length) {
      return st.days[today].filter(id => wordById(code, id));
    }
    const already = new Set(unlockedIds(code));
    const nextBatch = L.words.filter(w => !already.has(w[0])).slice(0, WORDS_PER_DAY).map(w => w[0]);
    if (nextBatch.length) {
      st.days[today] = nextBatch;
      if (typeof save === 'function') save();
      if (typeof cloudSync === 'function') cloudSync();
    }
    return nextBatch;
  }

  function getCumulativePool(code, dayKeyOverride) {
    const st = ensureStore(code);
    const today = dayKeyOverride || todayKey();
    const todayIds = ensureTodayBatch(code, today);
    const poolSet = new Set();
    // All words learned on previous days
    Object.keys(st.learned).forEach(id => {
      if (wordById(code, id)) poolSet.add(id);
    });
    // Plus any previously unlocked day batches before today (in case child reviewed them)
    Object.entries(st.days).forEach(([day, arr]) => {
      if (day <= today && Array.isArray(arr)) arr.forEach(id => { if (wordById(code, id)) poolSet.add(id); });
    });
    // Plus today's 5 words
    todayIds.forEach(id => poolSet.add(id));
    return {
      today,
      todayIds,
      priorIds: [...poolSet].filter(id => !todayIds.includes(id)),
      allIds: [...poolSet],
      lockedCount: Math.max(0, LANGS[code].words.length - poolSet.size)
    };
  }

  function markWordLearned(code, id, dayKeyOverride) {
    const st = ensureStore(code);
    const today = dayKeyOverride || todayKey();
    if (!wordById(code, id)) return;
    if (!st.learned[id]) {
      st.learned[id] = { first: today, last: today, right: 0, wrong: 0 };
    } else {
      st.learned[id].last = today;
    }
    if (typeof save === 'function') save();
  }

  function buildQuizQuestions(code, mode, dayKeyOverride) {
    const L = LANGS[code];
    const poolInfo = getCumulativePool(code, dayKeyOverride);
    // Strict cumulative rule: NEVER pull locked future words!
    const sourceIds = mode === 'today' ? poolInfo.todayIds : poolInfo.allIds;
    const words = _shuf(sourceIds.map(id => wordById(code, id)).filter(Boolean));
    if (!words.length) return [];

    // Cap single session to 15 questions so kids stay engaged; prioritize today's words + weakest prior words
    let chosen = words;
    if (chosen.length > 15) {
      const st = ensureStore(code);
      const todayW = words.filter(w => poolInfo.todayIds.includes(w[0]));
      const olderW = words.filter(w => !poolInfo.todayIds.includes(w[0])).sort((a, b) => {
        const ma = st.learned[a[0]] || { right: 0, wrong: 0 };
        const mb = st.learned[b[0]] || { right: 0, wrong: 0 };
        return (ma.right - ma.wrong) - (mb.right - mb.wrong);
      });
      chosen = _shuf([...todayW, ...olderW.slice(0, Math.max(0, 15 - todayW.length))]);
    }

    const allDistractorWords = L.words;
    return chosen.map((w, idx) => {
      const [id, cat, em, target, pron, eng, exT, exE] = w;
      const qType = idx % 3; // 0: Target->Eng, 1: Eng->Target, 2: Listen/Clue->Eng
      const peers = _shuf(allDistractorWords.filter(x => x[0] !== id)).slice(0, 3);
      if (qType === 1) {
        const opts = _shuf([target, ...peers.map(x => x[3])]);
        return { id, type: 'en2tg', cat, prompt: `How do you say "${eng}" in ${L.name}?`, vis: `<span class="big">${em}</span><b>${_esc(eng)}</b>`, speak: target, ans: target, opts, lesson: `${em} <b>${_esc(target)}</b> (${_esc(pron)}) means <b>${_esc(eng)}</b>. Example: "${_esc(exT)}" (${_esc(exE)})` };
      }
      if (qType === 2) {
        const opts = _shuf([eng, ...peers.map(x => x[5])]);
        return { id, type: 'listen', cat, prompt: `Listen or read the clue — what does it mean?`, vis: `<button class="btn teal" onclick="langSpeak('${code}','${_esc(target).replace(/'/g, "\\'")}')">🔊 Hear word</button><div class="lang-hint-word">${_esc(target)} <small>(${_esc(pron)})</small></div>`, speak: target, ans: eng, opts, lesson: `${em} <b>${_esc(target)}</b> (${_esc(pron)}) means <b>${_esc(eng)}</b>! Example: "${_esc(exT)}"` };
      }
      const opts = _shuf([eng, ...peers.map(x => x[5])]);
      return { id, type: 'tg2en', cat, prompt: `What does "${target}" mean in English?`, vis: `<span class="big">${em}</span><div class="lang-bigword">${_esc(target)}</div><small class="lang-pron">${_esc(pron)}</small>`, speak: target, ans: eng, opts, lesson: `${em} <b>${_esc(target)}</b> (${_esc(pron)}) means <b>${_esc(eng)}</b>. Example: "${_esc(exT)}" (${_esc(exE)})` };
    });
  }

  function langSpeak(code, text) {
    const L = LANGS[code];
    if (!L || !window.speechSynthesis) {
      if (typeof toast === 'function') toast('Voice pronunciation is not available on this browser.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = L.speech;
      u.rate = 0.85;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const match = voices.find(v => (v.lang || '').toLowerCase().startsWith(L.speech.slice(0, 2).toLowerCase()));
      if (match) u.voice = match;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function masteryStars(rec) {
    if (!rec) return '☆';
    const net = (rec.right || 0) - (rec.wrong || 0);
    if (net >= 3) return '⭐⭐⭐';
    if (net >= 2) return '⭐⭐';
    return '⭐';
  }

  function langStats(code) {
    if (!code) {
      return Object.keys(LANGS).reduce((acc, c) => { acc[c] = langStats(c); return acc; }, {});
    }
    const st = ensureStore(code);
    const info = getCumulativePool(code);
    const learnedCount = Object.keys(st.learned).length;
    return {
      code,
      totalWords: LANGS[code].words.length,
      learnedCount,
      todayCount: info.todayIds.length,
      priorCount: info.priorIds.length,
      quizPoolCount: info.allIds.length,
      lockedCount: info.lockedCount,
      streak: st.streak,
      totPts: st.totPts
    };
  }

  /* ---------- Views ---------- */
  function renderHub() {
    const appEl = document.getElementById('app');
    if (!appEl) return;
    const cards = Object.values(LANGS).map(L => {
      const s = langStats(L.code);
      const pct = Math.round((s.learnedCount / s.totalWords) * 100);
      return `<article class="card lang-card" style="--la:${L.accent};--lsoft:${L.soft}">
        <div class="row between">
          <div class="lang-head"><span class="lang-flag">${L.flag}</span><div><h3>${_esc(L.name)}</h3><small>${_esc(L.native)}</small></div></div>
          <span class="pill">${s.learnedCount}/${s.totalWords} learned</span>
        </div>
        <p style="margin:8px 0">${_esc(L.tagline)}</p>
        <div class="lang-bar"><span style="width:${pct}%"></span></div>
        <div class="row between" style="margin-top:10px;font-size:.86rem;color:#5a5a55">
          <span>🔥 ${s.streak} day streak · ⭐ ${s.totPts} XP</span>
          <span>🔒 ${s.lockedCount} coming later</span>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn alt" onclick="langOpen('${L.code}')">📖 Today's 5 words</button>
          <button class="btn ghost" onclick="langStartQuiz('${L.code}','all')">🎯 Quiz (${s.quizPoolCount})</button>
        </div>
      </article>`;
    }).join('');

    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="back()">← Back</button><h2>🌍 World Languages</h2><span></span></div>
      <p class="lead">Learn <b>5 new everyday words</b> each day! Yesterday's words stay in your notebook so every quiz builds on what you already learned.</p>
      <div class="lang-grid">${cards}</div>`;
  }

  function renderLangHome(code) {
    const appEl = document.getElementById('app');
    const L = LANGS[code];
    if (!appEl || !L) return renderHub();
    const st = ensureStore(code);
    const info = getCumulativePool(code);
    const todayWords = info.todayIds.map(id => wordById(code, id)).filter(Boolean);
    const priorWords = info.priorIds.map(id => wordById(code, id)).filter(Boolean);
    const todayDone = todayWords.filter(w => !!st.learned[w[0]]).length;
    const quizPts = info.allIds.length * XP_PER_RIGHT;
    const quizCoins = info.allIds.length * COINS_PER_RIGHT;

    const wordRow = (w, isToday) => {
      const rec = st.learned[w[0]];
      const badge = rec ? `<span class="pill" title="Learned ${rec.first}">${masteryStars(rec)} Learned</span>` : `<span class="pill" style="background:#fff3e6;color:#b24f1a">New today</span>`;
      return `<div class="lang-wrow${isToday ? ' is-today' : ''}">
        <span class="lang-wem">${w[2]}</span>
        <div class="lang-wbody">
          <b>${_esc(w[3])}</b> <small class="lang-pron">${_esc(w[4])}</small>
          <div><small>${_esc(w[5])} · <i>${_esc(w[6])}</i></small></div>
        </div>
        <button class="btn ghost" style="padding:6px 10px;min-height:auto" onclick="langSpeak('${code}','${_esc(w[3]).replace(/'/g, "\\'")}')" aria-label="Listen to ${w[3]}">🔊</button>
        ${badge}
      </div>`;
    };

    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="languages()">← Languages</button><span class="pill">🔥 ${st.streak} day streak · ⭐ ${st.totPts} XP</span></div>
      <div class="card" style="background:${L.soft};border-color:${L.accent}">
        <div class="row between">
          <div class="lang-head"><span class="lang-flag">${L.flag}</span><div><h2 style="margin:0">${_esc(L.name)} <small style="font-weight:500">${_esc(L.native)}</small></h2><small>${_esc(info.today)} · ${todayDone}/${todayWords.length} of today's words learned</small></div></div>
          <span class="tag">${info.allIds.length}/${L.words.length} unlocked</span>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn alt" onclick="langStartLearn('${code}',0)">📖 ${todayDone === todayWords.length ? 'Review Today\'s 5 Words' : 'Learn Today\'s 5 Words'}</button>
          <button class="btn" onclick="langStartQuiz('${code}','all')">🎯 Cumulative Quiz (${info.allIds.length} words · up to ${quizPts} XP, 🪙 ${quizCoins})</button>
        </div>
        <p style="margin-top:8px"><small>Quiz includes <b>only</b> today's words${priorWords.length ? ` + <b>${priorWords.length}</b> words you learned earlier` : ''}. 🔒 <b>${info.lockedCount}</b> future words stay locked until coming days!</small></p>
      </div>
      <section class="card"><h3>✨ Today's 5 Everyday Words</h3><div class="lang-list">${todayWords.map(w => wordRow(w, true)).join('')}</div></section>
      ${priorWords.length ? `<section class="card"><h3>🧠 Your Remembered Words (Previous Days)</h3><div class="lang-list">${priorWords.map(w => wordRow(w, false)).join('')}</div></section>` : `<section class="card"><h3>🧠 Word Notebook</h3><p><small>After today, every word you learn stays remembered here and joins tomorrow's review quiz! Come back tomorrow to unlock 5 more words.</small></p></section>`}`;
  }

  function renderLearnCard() {
    const appEl = document.getElementById('app');
    const code = L_UI.code, L = LANGS[code];
    if (!appEl || !L) return renderHub();
    const info = getCumulativePool(code);
    const words = info.todayIds.map(id => wordById(code, id)).filter(Boolean);
    if (!words.length) return renderLangHome(code);
    const i = Math.max(0, Math.min(words.length - 1, L_UI.idx));
    L_UI.idx = i;
    const w = words[i];
    markWordLearned(code, w[0]);
    const isLast = i === words.length - 1;
    const dots = words.map((_, k) => `<span class="lang-dot${k <= i ? ' on' : ''}"></span>`).join('');

    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="langOpen('${code}')">← ${_esc(L.name)}</button><span class="pill">Word ${i + 1} of ${words.length}</span></div>
      <div class="lang-dots">${dots}</div>
      <div class="card lang-flash" style="border-color:${L.accent}">
        <span class="tag">${_esc(w[1])}</span>
        <div class="lang-fem">${w[2]}</div>
        <div class="lang-bigword">${_esc(w[3])}</div>
        <div class="lang-pron">${_esc(w[4])}</div>
        <button class="btn teal" style="margin:10px 0" onclick="langSpeak('${code}','${_esc(w[3]).replace(/'/g, "\\'")}')">🔊 Listen & repeat</button>
        <div class="lang-eng">${_esc(w[5])}</div>
        <div class="lang-ex"><b>Example:</b> ${_esc(w[6])}<br><small>${_esc(w[7])}</small></div>
      </div>
      <div class="row between" style="margin-top:12px">
        <button class="btn ghost" ${i === 0 ? 'disabled' : ''} onclick="langStepLearn(-1)">← Previous</button>
        ${isLast
          ? `<button class="btn alt" onclick="langStartQuiz('${code}','all')">🎯 Ready! Start Quiz (${info.allIds.length} words)</button>`
          : `<button class="btn alt" onclick="langStepLearn(1)">Next word →</button>`}
      </div>`;
  }

  function renderQuiz() {
    const appEl = document.getElementById('app');
    const qz = L_UI.quiz;
    if (!appEl || !qz) return renderHub();
    const L = LANGS[qz.code];
    if (qz.i >= qz.qs.length) return renderQuizSummary();
    const q = qz.qs[qz.i];
    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="langOpen('${qz.code}')">← Stop</button><span class="pill">${L.flag} ${_esc(L.name)} · ${_esc(q.cat)}</span><span class="pill">${qz.i + 1}/${qz.qs.length}</span></div>
      <div class="card q">
        <div class="vis" style="flex-direction:column;gap:8px">${q.vis}</div>
        <h2 class="qt">${_esc(q.prompt)}</h2>
        <div class="opts">${q.opts.map((o, idx) => `<button class="opt" onclick="langPick(${idx})">${_esc(o)}</button>`).join('')}</div>
        <div id="lfb" aria-live="polite" style="margin-top:12px"></div>
      </div>`;
  }

  function langPick(idx) {
    const qz = L_UI.quiz;
    if (!qz || qz.locked) return;
    const q = qz.qs[qz.i];
    const btns = document.querySelectorAll('.opt');
    const btn = btns[idx];
    if (!btn) return;
    const st = ensureStore(qz.code);
    const today = todayKey();
    const rec = st.learned[q.id] = st.learned[q.id] || { first: today, last: today, right: 0, wrong: 0 };
    rec.last = today;

    if (q.opts[idx] === q.ans) {
      qz.locked = true;
      btns.forEach(b => b.disabled = true);
      btn.classList.add('good');
      btn.textContent = '✓ ' + btn.textContent;
      if (qz.tries === 0) {
        qz.right++;
        rec.right = (rec.right || 0) + 1;
      }
      if (typeof beep === 'function') beep(1);
      const fb = document.getElementById('lfb');
      if (fb) fb.innerHTML = `<p class="big">🎉 Awesome! ${q.lesson}</p>`;
      if (typeof save === 'function') save();
      setTimeout(() => { qz.i++; qz.tries = 0; qz.locked = false; renderQuiz(); }, 1100);
    } else {
      btn.classList.add('no');
      btn.disabled = true;
      btn.textContent = '✗ ' + btn.textContent;
      if (qz.tries === 0) rec.wrong = (rec.wrong || 0) + 1;
      qz.tries++;
      if (typeof beep === 'function') beep(0);
      const fb = document.getElementById('lfb');
      if (fb) fb.innerHTML = `<div class="lesson"><h3>Nice try! 💡</h3><p>${q.lesson}</p><p><b>Pick the right answer to keep going!</b></p></div>`;
      if (typeof save === 'function') save();
    }
  }

  function renderQuizSummary() {
    const appEl = document.getElementById('app');
    const qz = L_UI.quiz;
    const L = LANGS[qz.code];
    const st = ensureStore(qz.code);
    const total = qz.qs.length;
    const right = qz.right;
    const isPerfect = right === total && total > 0;
    const xpEarned = right * XP_PER_RIGHT + (isPerfect ? PERFECT_XP : 0);
    const coinsEarned = right * COINS_PER_RIGHT + (isPerfect ? PERFECT_COINS : 0);

    if (!qz.awarded) {
      qz.awarded = true;
      const today = todayKey();
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yKey = todayKey(y);
      if (st.lastQuizDay !== today) {
        st.streak = st.lastQuizDay === yKey ? st.streak + 1 : 1;
        st.lastQuizDay = today;
      }
      st.quizzes = (st.quizzes || 0) + 1;
      st.totPts = (st.totPts || 0) + xpEarned;
      if (typeof S !== 'undefined' && S) {
        S.xp = (S.xp || 0) + xpEarned;
        S.coins = (S.coins || 0) + coinsEarned;
      }
      if (typeof bankLog === 'function' && coinsEarned > 0) {
        bankLog(coinsEarned, 'lang', `${L.name} quiz (${right}/${total})`);
      }
      if (typeof logResult === 'function') logResult('lang-' + qz.code, right, total);
      if (typeof save === 'function') save();
      if (typeof cloudSync === 'function') cloudSync();
      if (typeof beep === 'function') beep(2);
    }

    const info = getCumulativePool(qz.code);
    appEl.innerHTML = `<div class="card center" style="padding:26px">
      <div style="font-size:3rem">${isPerfect ? '🏆' : '🌟'}</div>
      <h2>${isPerfect ? 'Perfect Score!' : 'Great Practice!'}</h2>
      <p class="lead">You got <b>${right} out of ${total}</b> ${_esc(L.name)} questions right on the first try!</p>
      <div class="row center" style="gap:10px;margin:14px 0">
        <span class="pill" style="font-size:1.05rem">⭐ +${xpEarned} XP</span>
        <span class="pill" style="font-size:1.05rem">🪙 +${coinsEarned} coins</span>
        <span class="pill" style="font-size:1.05rem">🔥 ${st.streak} day streak</span>
      </div>
      <p><small>Remembered words: <b>${Object.keys(st.learned).length}/${L.words.length}</b> · ${info.lockedCount ? `Come back tomorrow to unlock <b>5</b> more new words!` : `You unlocked every word in ${L.name}! Keep reviewing!`}</small></p>
      <div class="row center" style="margin-top:16px">
        <button class="btn alt" onclick="langOpen('${qz.code}')">📖 Back to Notebook</button>
        <button class="btn ghost" onclick="langStartQuiz('${qz.code}','all')">🔁 Quiz Again</button>
      </div>
    </div>`;
  }

  /* ---------- Public API ---------- */
  function languages(code) {
    L_UI.quiz = null;
    if (code && LANGS[code]) { L_UI.code = code; L_UI.view = 'lang'; return renderLangHome(code); }
    L_UI.code = null; L_UI.view = 'hub';
    renderHub();
  }
  function langOpen(code) { L_UI.code = code; L_UI.view = 'lang'; L_UI.quiz = null; renderLangHome(code); }
  function langStartLearn(code, idx) {
    ensureTodayBatch(code);
    L_UI.code = code; L_UI.view = 'learn'; L_UI.idx = idx || 0;
    renderLearnCard();
  }
  function langStepLearn(delta) {
    L_UI.idx = (L_UI.idx || 0) + delta;
    renderLearnCard();
  }
  function langStartQuiz(code, mode) {
    const qs = buildQuizQuestions(code, mode || 'all');
    if (!qs.length) return langOpen(code);
    L_UI.code = code; L_UI.view = 'quiz';
    L_UI.quiz = { code, mode: mode || 'all', qs, i: 0, right: 0, tries: 0, locked: false, awarded: false };
    renderQuiz();
  }

  window.LANGS = LANGS;
  window.languages = languages;
  window.langOpen = langOpen;
  window.langStartLearn = langStartLearn;
  window.langStepLearn = langStepLearn;
  window.langStartQuiz = langStartQuiz;
  window.langPick = langPick;
  window.langSpeak = langSpeak;
  window.langStats = langStats;
  window._langTest = { ensureTodayBatch, getCumulativePool, markWordLearned, buildQuizQuestions, todayKey };
})(window);
