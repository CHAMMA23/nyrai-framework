// Writes README.md for the framework repo (txadmin/README.md) and for every resource repo.
// Usage: node txadmin/make-readmes.js
const fs = require('fs');
const path = require('path');

const OWNER = 'CHAMMA23';
const PREFIX = 'nyrai-';
const AUTHOR = 'TEAM NOVYRA';
const root = path.resolve(__dirname, '..');
const FRAMEWORK = `https://github.com/${OWNER}/${PREFIX}framework`;
const RAW = `https://raw.githubusercontent.com/${OWNER}/${PREFIX}framework/main`;
const RECIPE = `${RAW}/recipe.yaml`;
const LOGO = `${RAW}/assets/logo.png`;
const BANNER = `${RAW}/assets/banner.png`;
const SKIP = new Set(['clothing', 'monitor']);

const info = {
  // [assets]
  assets: ['Shared props, textures and streamed assets used across the framework.'],
  cfx_onx_mp_faces: ['New multiplayer ped model faces.', { by: 'ONX / Ceptar' }],
  fonts: ['Custom NYRA-I fonts registered for in-game text and the UI.'],
  loadscreen: ['Elite competitive PvP loading screen with NYRA-I branding and video background.'],
  localpeds: ['Client-side local peds placed around lobbies and arenas.'],
  maps: ['All NYRA-I MLOs and custom maps (arenas, lobby, soccer pitches, shipment, hopout spots). Runtime interactions live in `misc`.'],
  playerids: ['Overhead player IDs and name tags.'],
  weapons: ['The custom NYRA-I weapons pack: models, textures, meta and weapon animations.'],
  // [core]
  core: ['The heart of the framework: players, lobbies, spawns, gangs, coins, KVP and database schema (auto-created and migrated on start).'],
  appearance: ['Ped customiser and clothing manager (saved outfits, gang clothing integration).'],
  ui: ['The main NUI front end (menus, HUD, lobby, store, profile) and its server bridges.'],
  // [nyra-i]
  admin: ['Administration menu and player moderation: kick, ban, teleport, noclip, reports, permission refresh.'],
  aimtraining: ['Aim trainer with targets and bots for warming up.'],
  battlepass: ['Seasons, XP tiers and unlockable rewards (links to the shop and calling cards).'],
  callingcards: ['Profile calling card cosmetics and unlocks.'],
  devmenu: ['Developer and debug menu for building and testing content.'],
  discord: ['Discord bot bridge: role sync, admin roles and role-locked content.'],
  friends: ['Friends list, invites and online presence.'],
  gamechat: ['Custom chat with channels, coloured tags and mutes.'],
  gamemodes: ['Free-for-all modes: Pistol FFA, Rifle FFA, Wingman FFA, Mosin FFA, Car Fights FFA and Gun Game.'],
  gangclothing: ['Gang apparel locked to Discord roles.'],
  hopouts: ['Competitive hopouts arena: 1v1 up to 5v5.'],
  killclips: ['Kill and death replay camera with optional clip recording and upload.'],
  misc: ['Podium displays, world interactions, photo mode and Rockstar Editor hooks.'],
  patches: ['Anti-crash and exploit protections.'],
  perks: ['Perks system and quick emotes.'],
  profanity: ['Word blacklist filter for chat and names.'],
  ranked: ['Competitive ranked play: ELO ratings, seasons and party matchmaking.'],
  safezones: ['Safe zones and spawn protection.'],
  shop: ['Store for weapon skins, clothing and cosmetics, with creator codes.'],
  sns: ['In-game social media feed.'],
  weaponcosmetics: ['Weapon charms and cosmetic attachments.'],
  // [standalone] third-party
  oxmysql: ['MySQL / MariaDB connector for FXServer.', { by: 'Overextended', upstream: 'https://github.com/overextended/oxmysql' }],
  ox_lib: ['Shared library of utility functions, UI and callbacks.', { by: 'Overextended', upstream: 'https://github.com/overextended/ox_lib' }],
  'pma-voice': ['Proximity voice chat with radio and calls, built on FiveM Mumble.', { by: 'AvarianKnight', upstream: 'https://github.com/AvarianKnight/pma-voice' }],
};

const commands = {
  core: ['lobby', 'spawn', 'tospawn', 'leave', 'gang', 'skin', 'appearance', 'revive', 'coords', 'debuginfo', 'addcoins (admin)'],
  admin: ['admin', 'report', 'kick', 'ban', 'unban', 'tp', 'tpm', 'back', 'noclip', 'coords', 'getcoords', 'refreshperms'],
  ui: ['compass', 'cancelprogress'],
  devmenu: ['devmenu'],
  gamechat: ['mute', 'unmute'],
  ranked: ['lobbybots'],
  shop: ['creatorcode'],
  callingcards: ['unlockcard'],
  perks: ['perks', 'e', 'a', 'h', 'r'],
  misc: ['picture', 'record', 'rockstareditor'],
  sns: ['car', 'gun', 'dv'],
  'pma-voice': ['vol', 'cycleproximity'],
};

// discover resources
const list = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    if (fs.existsSync(path.join(p, 'fxmanifest.lua'))) list.push(p); else walk(p);
  }
})(path.join(root, 'resources'));

const resources = list.map(dir => {
  const name = path.basename(dir);
  const rel = path.relative(root, dir).split(path.sep).join('/');
  const category = rel.split('/')[1];
  const manifest = fs.readFileSync(path.join(dir, 'fxmanifest.lua'), 'utf8');
  const deps = [];
  for (const m of manifest.matchAll(/dependencies\s*\{([^}]*)\}/gs)) for (const d of m[1].matchAll(/['"]([^'"]+)['"]/g)) deps.push(d[1]);
  for (const m of manifest.matchAll(/dependency\s+['"]([^'"]+)['"]/g)) deps.push(m[1]);
  return { dir, name, rel, category, deps, stream: fs.existsSync(path.join(dir, 'stream')) };
}).filter(r => !SKIP.has(r.name));

const byName = Object.fromEntries(resources.map(r => [r.name, r]));
const repoUrl = n => `https://github.com/${OWNER}/${PREFIX}${n}`;
const link = n => byName[n] ? `[${n}](${repoUrl(n)})` : `\`${n}\``;
const desc = n => (info[n] || [`NYRA-I ${n}.`])[0];
const thirdParty = n => (info[n] || [])[1];
const catOrder = ['[standalone]', '[core]', '[assets]', '[nyra-i]'];
const catTitle = { '[standalone]': 'Standalone libraries', '[core]': 'Core', '[assets]': 'Assets, maps and weapons', '[nyra-i]': 'Gameplay' };

function depText(r) {
  const res = r.deps.filter(d => !d.startsWith('/'));
  const sys = r.deps.filter(d => d.startsWith('/')).map(d => d === '/onesync' ? 'OneSync' : d.startsWith('/gameBuild:') ? `game build ${d.split(':')[1]}` : d.startsWith('/server:') ? `server artifact ${d.split(':')[1]}+` : d);
  const out = [];
  if (res.length) out.push(res.map(link).join(', '));
  if (sys.length) out.push(sys.join(', '));
  return out.join('; ') || 'none';
}

// ---------- per-resource README ----------
for (const r of resources) {
  const tp = thirdParty(r.name);
  const cmds = commands[r.name];
  const lines = [
    `<p align="center"><a href="${FRAMEWORK}"><img src="${LOGO}" alt="NYRA-I" width="420"></a></p>`,
    '',
    `# ${r.name}`,
    '',
    `> Part of the **[NYRA-I Framework](${FRAMEWORK})**, a competitive PvP framework for FiveM.`,
    '',
    desc(r.name),
    '',
    '## Details',
    '',
    '| | |',
    '|---|---|',
    `| Category | \`${r.category}\` |`,
    `| Install path | \`${r.rel}\` |`,
    `| Depends on | ${depText(r)} |`,
    `| Streams assets | ${r.stream ? 'yes' : 'no'} |`,
  ];
  if (tp) lines.push(`| Original author | ${tp.by}${tp.upstream ? ` ([upstream](${tp.upstream}))` : ''} |`);
  lines.push('');
  if (cmds) lines.push('## Commands', '', cmds.map(c => `- \`/${c.split(' ')[0]}\`${c.includes(' ') ? ' ' + c.slice(c.indexOf(' ') + 1) : ''}`).join('\n'), '');
  lines.push(
    '## Installation',
    '',
    `The easiest way is the full framework recipe, which installs this resource with everything it needs. In txAdmin choose **Remote URL Template** and paste:`,
    '',
    '```text',
    RECIPE,
    '```',
    '',
    'Manual install:',
    '',
    `1. Download or clone this repository into \`${r.rel}\` of your server.`,
    `2. Make sure its dependencies are installed and started first (${depText(r)}).`,
    `3. ${r.category === '[nyra-i]' ? 'It is started by `ensure [nyra-i]` in `server.cfg`.' : `Add \`ensure ${r.name}\` to \`server.cfg\`.`}`,
    '',
    `Full setup guide, configuration and the list of every resource: **[NYRA-I Framework](${FRAMEWORK})**.`,
    '',
    '---',
    '',
    tp
      ? `Original work by **${tp.by}**${tp.upstream ? ` ([source](${tp.upstream}))` : ''}, under its own licence. Packaged for NYRA-I by **${AUTHOR}**.`
      : `Made by **${AUTHOR}**.`,
    ''
  );
  fs.writeFileSync(path.join(r.dir, 'README.md'), lines.join('\n'));
}

// ---------- framework README ----------
const tables = catOrder.map(cat => {
  const rows = resources.filter(r => r.category === cat).map(r => `| [${r.name}](${repoUrl(r.name)}) | ${desc(r.name)} |`);
  if (cat === '[assets]') rows.push('| `clothing` | Clothing pack. Not on GitHub because of its size: copy it in manually (see below). |');
  return `### ${catTitle[cat]} \`${cat}\`\n\n| Resource | What it does |\n|---|---|\n${rows.join('\n')}`;
}).join('\n\n');

const fw = `<p align="center">
  <img src="assets/logo.png" alt="NYRA-I" width="560">
</p>

<p align="center">
  <b>Competitive PvP framework for FiveM</b><br>
  Hopouts · Ranked ELO · FFA game modes · Gun Game · Soccer · Battle pass · Shop<br><br>
  <img alt="FiveM" src="https://img.shields.io/badge/FiveM-server-00bcd4">
  <img alt="Game build" src="https://img.shields.io/badge/game%20build-3258-00bcd4">
  <img alt="OneSync" src="https://img.shields.io/badge/OneSync-required-00bcd4">
  <img alt="txAdmin" src="https://img.shields.io/badge/txAdmin-recipe-00bcd4">
  <img alt="Author" src="https://img.shields.io/badge/author-${encodeURIComponent(AUTHOR).replace(/-/g, '--')}-0b1f2a">
</p>

![NYRA-I](assets/banner.png)

## About

**NYRA-I** is a complete, ready-to-run competitive PvP framework for FiveM, made by **${AUTHOR}**. It ships everything a PvP server needs: lobbies and spawns, ranked matchmaking, free-for-all modes, hopouts, a full NUI interface, a cosmetic store and battle pass, admin tools, and every MLO, map and custom weapon. Each resource lives in its own repository and the whole framework installs in one step with the txAdmin recipe below.

## Features

- **Game modes:** Pistol FFA, Rifle FFA, Wingman FFA, Mosin FFA, Car Fights FFA and Gun Game.
- **Hopouts:** competitive hopouts from 1v1 up to 5v5.
- **Ranked:** ELO ratings, seasons and party matchmaking.
- **Arenas and maps:** custom MLOs for the lobby, arenas, shipment, gov, soccer pitches (3v3, 5v5, park, arena) and city hopout spots.
- **Custom weapons pack** with skins, charms and cosmetic attachments.
- **Progression:** battle pass with seasons and XP, calling cards, kill effects.
- **Store:** weapon skins, clothing and cosmetics with creator codes.
- **Social:** friends and invites, in-game social feed, chat channels with coloured tags.
- **Kill clips:** death and kill replay camera.
- **Aim training** with targets and bots.
- **Discord integration:** role sync, admin roles and role-locked gang clothing.
- **Admin tools:** admin menu, reports, bans, teleports, noclip, developer menu.
- **Protection:** anti-crash and exploit patches, profanity filter, safe zones.
- **Database:** the schema is created and migrated automatically on start.

## Requirements

| Requirement | Version |
|---|---|
| FXServer artifacts | recent Windows or Linux build (server 12913 or newer) |
| Game build | 3258 (\`sv_enforceGameBuild 3258\`) |
| OneSync | on |
| Database | MySQL 8 or MariaDB 10.6+ |
| txAdmin | bundled with FXServer |
| License key | from [FiveM Keymaster](https://keymaster.fivem.net) |

## Installation (txAdmin recipe, recommended)

1. Open txAdmin and start the setup: **Deploy a server**, then choose **Remote URL Template**.
2. Paste this URL:

   \`\`\`text
   ${RECIPE}
   \`\`\`

3. Enter your server name, license key and database details. txAdmin creates the database, imports the schema and writes \`server.cfg\` for you.
4. Let the recipe run. It downloads all ${resources.length} resources (around 1.7 GB) into the right folders.
5. **Clothing pack:** copy your \`clothing\` folder into \`resources/[assets]/clothing\`. It is not on GitHub because of its size. \`server.cfg\` already has \`ensure clothing\`.
6. Start the server.

## Manual installation

1. Create a server data folder with a \`resources\` folder inside.
2. Clone every resource into its category folder:

   | Folder | Resources |
   |---|---|
${catOrder.map(cat => `   | \`resources/${cat}\` | ${resources.filter(r => r.category === cat).map(r => r.name).join(', ')} |`).join('\n')}

   For example: \`git clone ${repoUrl('core')} "resources/[core]/core"\`.
3. Create a database (for example \`nyrai\`) and import [\`install.sql\`](install.sql).
4. Copy [\`server.cfg\`](server.cfg) into the server folder and fill in the \`{{ }}\` values: endpoints, server name, max clients, database connection string, admin principal and license key.
5. Copy the clothing pack into \`resources/[assets]/clothing\`.
6. Start FXServer with \`+exec server.cfg\` and OneSync on.

## Configuration

All settings are in \`server.cfg\`. The integration convars are commented out by default:

| Convar | What it does |
|---|---|
| \`mysql_connection_string\` | Database connection used by oxmysql. |
| \`nyra-i_discordBotToken\` | Discord bot token for role sync. |
| \`nyra-i_discordGuildId\` | Your Discord server ID. |
| \`nyra-i_adminDiscordRoles\` | JSON map of Discord role ID to admin group, for example \`{"123...":"moderator"}\`. |
| \`nyra-i_groupRoles\` | JSON map of gang name to Discord role ID, for role-locked gang clothing. |
| \`nyra-i_webhook_logs\`, \`nyra-i_webhook_errors\` | Discord webhooks for logs and errors. |
| \`killclips_signerUrl\`, \`killclips_signerSecret\` | Optional signer for uploading kill clips. |
| \`nyra-i:discordUrl\`, \`nyra-i:storeUrl\` | Links shown in the UI for your Discord and store. |
| \`env\` | \`development\` or \`production\`. |

Resource-specific settings are in each resource's \`config/\` folder (for example \`core/config/shared.lua\`). Replace the Discord, store and website links there with your own.

### Admins and permissions

Admins are given through ACE groups. The txAdmin master admin is added automatically. To add more:

\`\`\`cfg
add_principal identifier.fivem:1234567 group.admin
add_principal identifier.discord:123456789012345678 group.moderator
\`\`\`

| Group | Permission |
|---|---|
| \`group.admin\` | \`nyra-i.admin\`, \`nyra-i.manage\`, \`nyra-i.dev\` and all commands |
| \`group.moderator\` | \`nyra-i.preset.moderator\` |
| \`group.support\` | \`nyra-i.preset.support\` |

## Commands

| Command | Who | What it does |
|---|---|---|
| \`/lobby\` | everyone | Return to the lobby. |
| \`/spawn\`, \`/tospawn\` | everyone | Go to spawn. |
| \`/leave\` | everyone | Leave the current mode. |
| \`/gang\` | everyone | Gang menu. |
| \`/report\` | everyone | Send a report to staff. |
| \`/perks\` | everyone | Perks menu. |
| \`/compass\` | everyone | Toggle the compass. |
| \`/creatorcode\` | everyone | Set a creator code in the shop. |
| \`/vol\` | everyone | Voice volume. |
| \`/admin\` | staff | Open the admin menu. |
| \`/kick\`, \`/ban\`, \`/unban\` | staff | Moderation. |
| \`/tp\`, \`/tpm\`, \`/back\`, \`/noclip\` | staff | Movement tools. |
| \`/refreshperms\` | staff | Reload permissions. |
| \`/devmenu\` | developers | Developer menu. |

## Resources

Every resource has its own repository:

${tables}

## Upgrading an existing database

If your server used the old database name, run [\`database_move_to_nyrai.sql\`](database_move_to_nyrai.sql) once before the first start: it moves every table into the \`nyrai\` database. Stored IDs and settings are migrated automatically on the first start.

## Updating

Re-run the recipe on a fresh folder, or \`git pull\` inside each resource folder.

## Files in this repository

| File | Purpose |
|---|---|
| [\`recipe.yaml\`](recipe.yaml) | txAdmin recipe that installs the whole framework. |
| [\`server.cfg\`](server.cfg) | \`server.cfg\` template used by the recipe. |
| [\`install.sql\`](install.sql) | Database schema. |
| [\`database_move_to_nyrai.sql\`](database_move_to_nyrai.sql) | One-time move of an old database into \`nyrai\`. |
| [\`publish-resources.js\`](publish-resources.js) | Maintainer script: publishes every resource to its own repository and regenerates the recipe. |
| [\`make-readmes.js\`](make-readmes.js) | Maintainer script: generates these READMEs. |

## Credits

- **${AUTHOR}**: NYRA-I framework, UI, game modes, maps and assets.
- [Overextended](https://github.com/overextended): [ox_lib](https://github.com/overextended/ox_lib) and [oxmysql](https://github.com/overextended/oxmysql).
- [AvarianKnight](https://github.com/AvarianKnight): [pma-voice](https://github.com/AvarianKnight/pma-voice).
- ONX / Ceptar: multiplayer ped faces.

---

<p align="center"><img src="assets/icon.png" width="64" alt=""><br>Made by <b>${AUTHOR}</b></p>
`;
fs.writeFileSync(path.join(__dirname, 'README.md'), fw);
console.log(`README.md written for the framework and ${resources.length} resources`);
