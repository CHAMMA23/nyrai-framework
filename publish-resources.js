// Publish every resource as its own GitHub repo (CHAMMA23/nyrai-<resource>) and regenerate recipe.yaml.
// Usage: node txadmin/publish-resources.js [--only name1,name2] [--recipe-only]
// Needs git and an authenticated GitHub CLI (gh auth login). Safe to re-run: existing repos are just pushed.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const OWNER = 'CHAMMA23';
const PREFIX = 'nyrai-';
const root = path.resolve(__dirname, '..');
const GH = process.env.GH_EXE || 'gh';
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const recipeOnly = args.includes('--recipe-only');
const SKIP = new Set(['clothing', 'monitor']);
const IGNORE = ['resource.rpf', 'resource.sfl', '*.rpf.db', '*.sfl.db', '1104_backup.mp4', 'node_modules/', '.DS_Store', 'Thumbs.db'];

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const run = (cmd, a, cwd, quiet) => execFileSync(cmd, a, { cwd, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8', maxBuffer: 1 << 26 });

const resources = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (fs.existsSync(path.join(p, 'fxmanifest.lua'))) resources.push(p); else walk(p);
  }
})(path.join(root, 'resources'));

const list = resources
  .map(p => ({ dir: p, name: path.basename(p), rel: path.relative(root, p).split(path.sep).join('/') }))
  .filter(r => !SKIP.has(r.name));

function describe(r) {
  const m = fs.readFileSync(path.join(r.dir, 'fxmanifest.lua'), 'utf8').match(/description\s*['"]([^'"]+)['"]/);
  return `NYRA-I FiveM resource: ${r.name}${m ? ' - ' + m[1] : ''}`.slice(0, 300);
}

function repoExists(repo) {
  try { run(GH, ['repo', 'view', `${OWNER}/${repo}`, '--json', 'name'], root, true); return true; } catch { return false; }
}

if (!recipeOnly) {
  for (const r of list) {
    if (only && !only.includes(r.name)) continue;
    const repo = PREFIX + r.name;
    console.log(`\n=== ${r.rel} -> ${OWNER}/${repo}`);
    const gi = path.join(r.dir, '.gitignore');
    if (!fs.existsSync(gi)) fs.writeFileSync(gi, IGNORE.join('\n') + '\n');
    if (!fs.existsSync(path.join(r.dir, '.git'))) {
      run('git', ['init', '-q', '-b', 'main'], r.dir);
      run('git', ['config', 'user.name', OWNER], r.dir);
      run('git', ['config', 'user.email', `${OWNER}@users.noreply.github.com`], r.dir);
      run('git', ['config', 'core.longpaths', 'true'], r.dir);
      run('git', ['config', 'core.autocrlf', 'false'], r.dir);
      run('git', ['config', 'http.postBuffer', '524288000'], r.dir);
    }
    run('git', ['add', '-A'], r.dir);
    const pending = run('git', ['status', '--porcelain'], r.dir, true).trim();
    if (pending) run('git', ['commit', '-q', '-m', `${r.name}: NYRA-I release`], r.dir);
    if (!repoExists(repo)) {
      // GitHub limits how fast repositories can be created: wait and retry instead of failing.
      for (let attempt = 1; ; attempt++) {
        try {
          run(GH, ['repo', 'create', `${OWNER}/${repo}`, '--public', '--description', describe(r)], r.dir, true);
          console.log(`created https://github.com/${OWNER}/${repo}`);
          break;
        } catch (e) {
          const msg = `${e.stderr || ''}${e.stdout || ''}`;
          if (attempt >= 20 || !/too many|too quickly|rate limit|secondary/i.test(msg)) throw e;
          console.log(`GitHub rate limit hit, waiting 3 minutes (attempt ${attempt}/20)...`);
          sleep(180000);
        }
      }
      sleep(20000);
    }
    const remotes = run('git', ['remote'], r.dir, true);
    if (!remotes.split(/\s+/).includes('origin')) run('git', ['remote', 'add', 'origin', `https://github.com/${OWNER}/${repo}.git`], r.dir);
    run('git', ['push', '-u', 'origin', 'main'], r.dir);
  }
}

// recipe.yaml: download each resource repo into its category folder
const tasks = list.map(r => [
  `  - action: download_github`,
  `    src: https://github.com/${OWNER}/${PREFIX}${r.name}`,
  `    ref: main`,
  `    dest: ./${r.rel}`,
].join('\n')).join('\n');
const recipe = `$engine: 3
$onesync: on
name: NYRA-I Framework
version: 1.0.0
author: TEAM NOVYRA
description: >-
  NYRA-I competitive PvP framework: every resource (core, UI, game modes, ranked, shop, admin),
  all MLOs/maps, the custom weapons pack, loadscreen and assets, each from its own repository.
  The clothing pack is not included: copy resources/[assets]/clothing into the server after the install.

tasks:
${tasks}

  # Database: txAdmin creates the database you chose, then the schema is imported into it.
  - action: download_github
    src: https://github.com/${OWNER}/${PREFIX}framework
    ref: main
    dest: ./tmp/recipe
  - action: connect_database
  - action: query_database
    file: ./tmp/recipe/install.sql

  # server.cfg with your license key, database and admin filled in by txAdmin.
  - action: move_path
    src: ./tmp/recipe/server.cfg
    dest: ./server.cfg
  - action: replace_string
    mode: all_vars
    file: ./server.cfg
  - action: remove_path
    path: ./tmp
`;
fs.writeFileSync(path.join(__dirname, 'recipe.yaml'), recipe);
console.log(`\nrecipe.yaml written with ${list.length} resources`);
