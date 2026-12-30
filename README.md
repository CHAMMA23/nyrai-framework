<p align="center">
  <img src="assets/logo.png" alt="NYRA-I" width="560">
</p>

<p align="center">
  <b>Competitive PvP framework for FiveM</b><br>
  Hopouts · Ranked ELO · FFA game modes · Gun Game · Soccer · Battle pass · Shop<br><br>
  <img alt="FiveM" src="https://img.shields.io/badge/FiveM-server-00bcd4">
  <img alt="Game build" src="https://img.shields.io/badge/game%20build-3258-00bcd4">
  <img alt="OneSync" src="https://img.shields.io/badge/OneSync-required-00bcd4">
  <img alt="txAdmin" src="https://img.shields.io/badge/txAdmin-recipe-00bcd4">
  <img alt="Author" src="https://img.shields.io/badge/author-TEAM%20NOVYRA-0b1f2a">
</p>

![NYRA-I](assets/banner.png)

## About

**NYRA-I** is a complete, ready-to-run competitive PvP framework for FiveM, made by **TEAM NOVYRA**. It ships everything a PvP server needs: lobbies and spawns, ranked matchmaking, free-for-all modes, hopouts, a full NUI interface, a cosmetic store and battle pass, admin tools, and every MLO, map and custom weapon. Each resource lives in its own repository and the whole framework installs in one step with the txAdmin recipe below.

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
| Game build | 3258 (`sv_enforceGameBuild 3258`) |
| OneSync | on |
| Database | MySQL 8 or MariaDB 10.6+ |
| txAdmin | bundled with FXServer |
| License key | from [FiveM Keymaster](https://keymaster.fivem.net) |

## Installation (txAdmin recipe, recommended)

1. Open txAdmin and start the setup: **Deploy a server**, then choose **Remote URL Template**.
2. Paste this URL:

   ```text
   https://raw.githubusercontent.com/CHAMMA23/nyrai-framework/main/recipe.yaml
   ```

3. Enter your server name, license key and database details. txAdmin creates the database, imports the schema and writes `server.cfg` for you.
4. Let the recipe run. It downloads all 35 resources (around 1.7 GB) into the right folders.
5. **Clothing pack:** copy your `clothing` folder into `resources/[assets]/clothing`. It is not on GitHub because of its size. `server.cfg` already has `ensure clothing`.
6. Start the server.

## Manual installation

1. Create a server data folder with a `resources` folder inside.
2. Clone every resource into its category folder:

   | Folder | Resources |
   |---|---|
   | `resources/[standalone]` | oxmysql, ox_lib, pma-voice |
   | `resources/[core]` | appearance, core, ui |
   | `resources/[assets]` | assets, cfx_onx_mp_faces, fonts, loadscreen, localpeds, maps, playerids, weapons |
   | `resources/[nyra-i]` | admin, aimtraining, battlepass, callingcards, devmenu, discord, friends, gamechat, gamemodes, gangclothing, hopouts, killclips, misc, patches, perks, profanity, ranked, safezones, shop, sns, weaponcosmetics |

   For example: `git clone https://github.com/CHAMMA23/nyrai-core "resources/[core]/core"`.
3. Create a database (for example `nyrai`) and import [`install.sql`](install.sql).
4. Copy [`server.cfg`](server.cfg) into the server folder and fill in the `{{ }}` values: endpoints, server name, max clients, database connection string, admin principal and license key.
5. Copy the clothing pack into `resources/[assets]/clothing`.
6. Start FXServer with `+exec server.cfg` and OneSync on.

## Configuration

All settings are in `server.cfg`. The integration convars are commented out by default:

| Convar | What it does |
|---|---|
| `mysql_connection_string` | Database connection used by oxmysql. |
| `nyra-i_discordBotToken` | Discord bot token for role sync. |
| `nyra-i_discordGuildId` | Your Discord server ID. |
| `nyra-i_adminDiscordRoles` | JSON map of Discord role ID to admin group, for example `{"123...":"moderator"}`. |
| `nyra-i_groupRoles` | JSON map of gang name to Discord role ID, for role-locked gang clothing. |
| `nyra-i_webhook_logs`, `nyra-i_webhook_errors` | Discord webhooks for logs and errors. |
| `killclips_signerUrl`, `killclips_signerSecret` | Optional signer for uploading kill clips. |
| `nyra-i:discordUrl`, `nyra-i:storeUrl` | Links shown in the UI for your Discord and store. |
| `env` | `development` or `production`. |

Resource-specific settings are in each resource's `config/` folder (for example `core/config/shared.lua`). Replace the Discord, store and website links there with your own.

### Admins and permissions

Admins are given through ACE groups. The txAdmin master admin is added automatically. To add more:

```cfg
add_principal identifier.fivem:1234567 group.admin
add_principal identifier.discord:123456789012345678 group.moderator
```

| Group | Permission |
|---|---|
| `group.admin` | `nyra-i.admin`, `nyra-i.manage`, `nyra-i.dev` and all commands |
| `group.moderator` | `nyra-i.preset.moderator` |
| `group.support` | `nyra-i.preset.support` |

## Commands

| Command | Who | What it does |
|---|---|---|
| `/lobby` | everyone | Return to the lobby. |
| `/spawn`, `/tospawn` | everyone | Go to spawn. |
| `/leave` | everyone | Leave the current mode. |
| `/gang` | everyone | Gang menu. |
| `/report` | everyone | Send a report to staff. |
| `/perks` | everyone | Perks menu. |
| `/compass` | everyone | Toggle the compass. |
| `/creatorcode` | everyone | Set a creator code in the shop. |
| `/vol` | everyone | Voice volume. |
| `/admin` | staff | Open the admin menu. |
| `/kick`, `/ban`, `/unban` | staff | Moderation. |
| `/tp`, `/tpm`, `/back`, `/noclip` | staff | Movement tools. |
| `/refreshperms` | staff | Reload permissions. |
| `/devmenu` | developers | Developer menu. |

## Resources

Every resource has its own repository:

### Standalone libraries `[standalone]`

| Resource | What it does |
|---|---|
| [oxmysql](https://github.com/CHAMMA23/nyrai-oxmysql) | MySQL / MariaDB connector for FXServer. |
| [ox_lib](https://github.com/CHAMMA23/nyrai-ox_lib) | Shared library of utility functions, UI and callbacks. |
| [pma-voice](https://github.com/CHAMMA23/nyrai-pma-voice) | Proximity voice chat with radio and calls, built on FiveM Mumble. |

### Core `[core]`

| Resource | What it does |
|---|---|
| [appearance](https://github.com/CHAMMA23/nyrai-appearance) | Ped customiser and clothing manager (saved outfits, gang clothing integration). |
| [core](https://github.com/CHAMMA23/nyrai-core) | The heart of the framework: players, lobbies, spawns, gangs, coins, KVP and database schema (auto-created and migrated on start). |
| [ui](https://github.com/CHAMMA23/nyrai-ui) | The main NUI front end (menus, HUD, lobby, store, profile) and its server bridges. |

### Assets, maps and weapons `[assets]`

| Resource | What it does |
|---|---|
| [assets](https://github.com/CHAMMA23/nyrai-assets) | Shared props, textures and streamed assets used across the framework. |
| [cfx_onx_mp_faces](https://github.com/CHAMMA23/nyrai-cfx_onx_mp_faces) | New multiplayer ped model faces. |
| [fonts](https://github.com/CHAMMA23/nyrai-fonts) | Custom NYRA-I fonts registered for in-game text and the UI. |
| [loadscreen](https://github.com/CHAMMA23/nyrai-loadscreen) | Elite competitive PvP loading screen with NYRA-I branding and video background. |
| [localpeds](https://github.com/CHAMMA23/nyrai-localpeds) | Client-side local peds placed around lobbies and arenas. |
| [maps](https://github.com/CHAMMA23/nyrai-maps) | All NYRA-I MLOs and custom maps (arenas, lobby, soccer pitches, shipment, hopout spots). Runtime interactions live in `misc`. |
| [playerids](https://github.com/CHAMMA23/nyrai-playerids) | Overhead player IDs and name tags. |
| [weapons](https://github.com/CHAMMA23/nyrai-weapons) | The custom NYRA-I weapons pack: models, textures, meta and weapon animations. |
| `clothing` | Clothing pack. Not on GitHub because of its size: copy it in manually (see below). |

### Gameplay `[nyra-i]`

| Resource | What it does |
|---|---|
| [admin](https://github.com/CHAMMA23/nyrai-admin) | Administration menu and player moderation: kick, ban, teleport, noclip, reports, permission refresh. |
| [aimtraining](https://github.com/CHAMMA23/nyrai-aimtraining) | Aim trainer with targets and bots for warming up. |
| [battlepass](https://github.com/CHAMMA23/nyrai-battlepass) | Seasons, XP tiers and unlockable rewards (links to the shop and calling cards). |
| [callingcards](https://github.com/CHAMMA23/nyrai-callingcards) | Profile calling card cosmetics and unlocks. |
| [devmenu](https://github.com/CHAMMA23/nyrai-devmenu) | Developer and debug menu for building and testing content. |
| [discord](https://github.com/CHAMMA23/nyrai-discord) | Discord bot bridge: role sync, admin roles and role-locked content. |
| [friends](https://github.com/CHAMMA23/nyrai-friends) | Friends list, invites and online presence. |
| [gamechat](https://github.com/CHAMMA23/nyrai-gamechat) | Custom chat with channels, coloured tags and mutes. |
| [gamemodes](https://github.com/CHAMMA23/nyrai-gamemodes) | Free-for-all modes: Pistol FFA, Rifle FFA, Wingman FFA, Mosin FFA, Car Fights FFA and Gun Game. |
| [gangclothing](https://github.com/CHAMMA23/nyrai-gangclothing) | Gang apparel locked to Discord roles. |
| [hopouts](https://github.com/CHAMMA23/nyrai-hopouts) | Competitive hopouts arena: 1v1 up to 5v5. |
| [killclips](https://github.com/CHAMMA23/nyrai-killclips) | Kill and death replay camera with optional clip recording and upload. |
| [misc](https://github.com/CHAMMA23/nyrai-misc) | Podium displays, world interactions, photo mode and Rockstar Editor hooks. |
| [patches](https://github.com/CHAMMA23/nyrai-patches) | Anti-crash and exploit protections. |
| [perks](https://github.com/CHAMMA23/nyrai-perks) | Perks system and quick emotes. |
| [profanity](https://github.com/CHAMMA23/nyrai-profanity) | Word blacklist filter for chat and names. |
| [ranked](https://github.com/CHAMMA23/nyrai-ranked) | Competitive ranked play: ELO ratings, seasons and party matchmaking. |
| [safezones](https://github.com/CHAMMA23/nyrai-safezones) | Safe zones and spawn protection. |
| [shop](https://github.com/CHAMMA23/nyrai-shop) | Store for weapon skins, clothing and cosmetics, with creator codes. |
| [sns](https://github.com/CHAMMA23/nyrai-sns) | In-game social media feed. |
| [weaponcosmetics](https://github.com/CHAMMA23/nyrai-weaponcosmetics) | Weapon charms and cosmetic attachments. |

## Upgrading an existing database

If your server used the old database name, run [`database_move_to_nyrai.sql`](database_move_to_nyrai.sql) once before the first start: it moves every table into the `nyrai` database. Stored IDs and settings are migrated automatically on the first start.

## Updating

Re-run the recipe on a fresh folder, or `git pull` inside each resource folder.

## Files in this repository

| File | Purpose |
|---|---|
| [`recipe.yaml`](recipe.yaml) | txAdmin recipe that installs the whole framework. |
| [`server.cfg`](server.cfg) | `server.cfg` template used by the recipe. |
| [`install.sql`](install.sql) | Database schema. |
| [`database_move_to_nyrai.sql`](database_move_to_nyrai.sql) | One-time move of an old database into `nyrai`. |
| [`publish-resources.js`](publish-resources.js) | Maintainer script: publishes every resource to its own repository and regenerates the recipe. |
| [`make-readmes.js`](make-readmes.js) | Maintainer script: generates these READMEs. |

## Credits

- **TEAM NOVYRA**: NYRA-I framework, UI, game modes, maps and assets.
- [Overextended](https://github.com/overextended): [ox_lib](https://github.com/overextended/ox_lib) and [oxmysql](https://github.com/overextended/oxmysql).
- [AvarianKnight](https://github.com/AvarianKnight): [pma-voice](https://github.com/AvarianKnight/pma-voice).
- ONX / Ceptar: multiplayer ped faces.

---

<p align="center"><img src="assets/icon.png" width="64" alt=""><br>Made by <b>TEAM NOVYRA</b></p>
