#!/usr/bin/env node
/**
 * LearnQuest repository validator (zero external dependencies).
 * Verifies PWA files, JS syntax (index.html + sw.js), secret hygiene,
 * and Supabase migration naming/structure.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const errors = [];

function fail(msg) {
  errors.push(msg);
  console.error(`❌ ${msg}`);
}

function ok(msg) {
  console.log(`✅ ${msg}`);
}

// 1. Required web app files
for (const file of ['index.html', 'sw.js', 'manifest.json', 'icon.svg']) {
  if (!fs.existsSync(path.join(root, file))) {
    fail(`Missing required file: ${file}`);
  }
}

// 2. Validate manifest.json
try {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  if (!manifest.name) fail('manifest.json is missing "name"');
  for (const icon of manifest.icons || []) {
    if (icon.src && !fs.existsSync(path.join(root, icon.src))) {
      fail(`manifest.json references missing icon: ${icon.src}`);
    }
  }
  ok('manifest.json is valid JSON and referenced icons exist');
} catch (err) {
  fail(`manifest.json parse error: ${err.message}`);
}

// 3. Validate sw.js syntax
try {
  const swCode = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  new vm.Script(swCode, { filename: 'sw.js' });
  ok('sw.js JavaScript syntax is valid');
} catch (err) {
  fail(`sw.js syntax error: ${err.message}`);
}

// 4. Validate inline <script> blocks in index.html
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let scriptIdx = 0;
let match;
while ((match = scriptRegex.exec(html)) !== null) {
  scriptIdx += 1;
  const code = match[1];
  try {
    new vm.Script(code, { filename: `index.html#script-${scriptIdx}` });
  } catch (err) {
    fail(`index.html inline <script> #${scriptIdx} syntax error: ${err.message}`);
  }
}
if (scriptIdx === 0) {
  fail('No inline <script> blocks found in index.html');
} else {
  ok(`index.html inline JavaScript is valid (${scriptIdx} script block${scriptIdx > 1 ? 's' : ''})`);
}

// 5. Secret hygiene check: ensure no service_role or sb_secret_ keys are committed
const filesToScan = ['index.html', 'sw.js', 'manifest.json', 'supabase/config.jsonc'];
for (const rel of filesToScan) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  if (/\bsb_secret_[A-Za-z0-9_-]+/.test(content)) {
    fail(`Potential Supabase secret key (sb_secret_*) detected in ${rel}`);
  }
  // Check for JWTs carrying service_role claim
  const jwtMatches = content.match(/eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g) || [];
  for (const jwt of jwtMatches) {
    try {
      const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));
      if (payload.role === 'service_role') {
        fail(`Supabase service_role JWT detected in ${rel}`);
      }
    } catch {
      // ignore non-JSON base64 matches
    }
  }
}
ok('No Supabase secret or service_role keys found in client/config files');

// 6. Validate Supabase migrations directory
const migrationsDir = path.join(root, 'supabase', 'migrations');
if (!fs.existsSync(migrationsDir)) {
  fail('Missing supabase/migrations directory');
} else {
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
  if (files.length === 0) {
    fail('No .sql migration files found in supabase/migrations/');
  } else {
    const migrationPattern = /^\d{14}_[a-z0-9_]+\.sql$/;
    for (const file of files) {
      if (!migrationPattern.test(file)) {
        fail(`Invalid migration filename (expected YYYYMMDDHHMMSS_snake_case.sql): ${file}`);
      }
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8').trim();
      if (!sql) {
        fail(`Migration file is empty: ${file}`);
      }
    }
    ok(`Supabase migrations look valid (${files.length} migration file${files.length > 1 ? 's' : ''})`);
  }
}

if (errors.length > 0) {
  console.error(`\nValidation failed with ${errors.length} error(s).`);
  process.exit(1);
}

console.log('\nAll LearnQuest checks passed.');
