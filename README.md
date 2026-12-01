# ⚔️ D&D 5e Virtual Tabletop

A comprehensive browser-based Dungeons & Dragons 5th Edition platform with full SRD rules, character creation, combat tracking, battle maps, dice rolling, and DM tools.

---

## 🚀 Deploy to GitHub Pages (Step by Step)

### Prerequisites
- A [GitHub account](https://github.com)
- [Git](https://git-scm.com/downloads) installed on your computer
- [Node.js](https://nodejs.org/) installed (version 18+, download the LTS version)

### Step 1 — Create a GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. **Repository name:** `dnd5e-vtt` (or whatever you like)
3. Set it to **Public**
4. **Do NOT** check "Add a README" (we already have one)
5. Click **Create repository**

### Step 2 — Upload This Project

Open a terminal/command prompt in **this folder** and run these commands one by one:

```bash
git init
git add .
git commit -m "Initial commit - D&D 5e VTT"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/dnd5e-vtt.git
git push -u origin main
```

> ⚠️ Replace `YOUR_USERNAME` with your actual GitHub username!

### Step 3 — Enable GitHub Pages

1. Go to your repo on GitHub
2. Click **Settings** (top menu bar)
3. Click **Pages** (left sidebar)
4. Under **Source**, select **GitHub Actions**
5. That's it! The workflow will auto-deploy.

### Step 4 — Wait & Visit

1. Click the **Actions** tab on your repo to watch the build
2. Wait 1-2 minutes for it to finish (green checkmark)
3. Your site is live at:

```
https://YOUR_USERNAME.github.io/dnd5e-vtt/
```

---

## ⚠️ If Your Repo Name Is Different

If you named your repo something other than `dnd5e-vtt`, you must update the base path:

1. Open `vite.config.js`
2. Change the `base` value to match your repo name:
   ```js
   base: '/your-repo-name/',
   ```
3. Commit and push the change

---

## 💻 Run Locally (for Development)

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Playing a campaign

Without a Claude API key, choose from the authored actions in each scene. The offline DM rolls a d20 with your character's ability and proficiency bonuses; failed checks let you try another choice. A successful check or won encounter lets you move on when ready. With a Claude API key or human DM, you can instead describe your own action, choose a skill, or select **No roll** for simple roleplay. Combat allows one attack action per turn.

Characters gain one level when their party completes a campaign, once per character for each campaign. The character sheet has no manual level-up control. The default one-scene Custom Campaign is an open sandbox and does not grant an AI DM completion reward.

At levels that grant an ability score increase, spend the new points from the character's Stats tab. New class features and spell choices can be recorded from the Features and Spells tabs. Characters begin with class gear and armor based AC; adding or removing armor in Inventory updates AC.

You can upload a portrait while creating a character or from their Character panel. The image is cropped and compressed in your browser, then saved with the character; it also appears for other players in the same room.

For adaptive narration that remembers recent actions and discoveries, enter your own Claude API key in the in-game Settings panel. The offline DM uses authored scene choices and short rule based responses.

Each campaign scene has an illustrated story backdrop and a tactical map in the **Map** tab. Maps show the scene's rooms, paths, walls, landmarks, and character tokens. Click a token, then a reachable square to move it; positions are saved per scene. During combat, movement follows the active creature's speed.

Use **Show Grid** on the map to see the exact walkable squares when an illustration does not line up with the tactical grid. Dash doubles movement for the turn, and Dodge gives attacks against that creature disadvantage until its next turn.

Settings lets the host export a JSON backup, import one, and reopen up to three previous games. A save error appears in the game if the browser cannot store the current game. Guests automatically try to reconnect after a dropped connection while the host remains online.

The DM's fog and added walls now save with each scene and sync to connected players. The room creator is the DM; guests join as players and can edit their own characters. The host can assign control of an existing character to a connected guest in the Characters panel. Combat resolves supported attack, save, automatic-hit, and healing spells using spell slots. For area spells, select every affected creature before resolving. Newly available spells can be learned from the character sheet after leveling. Spells that need additional effects display a reminder for the DM; spells without combat automation are handled manually.

## 🎙️ One-time recorded narration

The game can play recorded ElevenLabs narration for its scripted campaign scenes. Audio is generated once into `public/narration/` and served as static MP3 files. Players can turn on automatic narration or press **Listen** on a scene. No ElevenLabs key is included in the website, and playback uses no credits. AI-generated and custom DM text stays on screen because it cannot be recorded in advance.

1. The default voice is Grimblewood Thornwhisker (`ouL9IsyrSnUkCmfnD02u`), selected for this game. It costs 2 credits per character on the current ElevenLabs account.
2. Set `ELEVENLABS_API_KEY` in your local shell environment. Never commit or paste the API key into chat. Set `ELEVENLABS_VOICE_ID` only to use another voice.
3. Run `npm run narrate -- --list` to see how many clips and text characters remain.
4. Run `npm run narrate -- --generate` to record the missing clips, then `npm run build`.

Completed clips are kept if generation stops. Running the command again skips clips whose text, voice, and model still match. The default model is `eleven_v4`; `ELEVENLABS_MODEL_ID` can override it. Changing the voice or model intentionally regenerates the narration.

---

## 📦 What's Included

| Feature | Description |
|---------|-------------|
| **Character Creator** | All SRD races, classes, backgrounds, 4 stat methods |
| **Character Sheet** | Clickable stats, skills, saves — auto-rolls with modifiers |
| **Combat Tracker** | Initiative, turn order, HP tracking, action economy |
| **Battle Map** | 20×14 grid, drag tokens, fog of war |
| **Dice Roller** | All dice types, advantage/disadvantage, animated results |
| **Spell Reference** | 33+ SRD spells with search and filters |
| **Monster Manual** | 14 SRD monsters CR 1/8 to CR 21 |
| **DM Tools** | NPC/tavern/dungeon generators, loot tables, encounter builder |
| **Campaign Select** | 12 official campaigns + custom |
| **Chat Log** | Shared message and dice log |

---

## 📜 License

Game content follows the D&D 5e System Reference Document (SRD) under the Open Game License (OGL v1.0a).
This project is not affiliated with or endorsed by Wizards of the Coast.
