<div align="center">

# 🎬 demo-video-skill

## Built it — now how do you show it off?

**Show off your vibe-coded web app or tool with a demo video — no screen recorder, no editor.**
_Keep your app running, tell your coding agent **"make a demo video,"** and it drives the real screen, bakes in subtitles, a cursor and zoom, and hands you a finished mp4._

![Playwright](https://img.shields.io/badge/Playwright-headless-2EAD33?logo=playwright&logoColor=white)
![ffmpeg](https://img.shields.io/badge/ffmpeg-post--process-388E3C?logo=ffmpeg&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-macOS%20·%20Linux%20·%20Windows-555555)
![Agents](https://img.shields.io/badge/Agents-7%20coding%20agents-5E35B1)
![License](https://img.shields.io/badge/License-MIT-EAB308)

<sub><a href="README.md">한국어</a> · English</sub>

<br>

![sample demo produced by this skill](assets/demo.gif)

<sub>☝️ This clip was produced by the skill itself — driving a real running web app, with the subtitle bar, feature label, fake cursor and zoom all baked in code, and the "AI is analyzing" wait auto-compressed. &nbsp;·&nbsp; [▶ Full-quality MP4](assets/demo.mp4)</sub>

</div>

---

## Who it's for

You vibe-coded a web app or tool, and now you're stuck on the hardest part: **showing it to someone.** This skill hands that last step to your coding agent.

- **You built it but don't know how to show it.** Skip the screen-recorder, the awkward mouse, and the editor — a finished walkthrough comes out the other end.
- **You need to share the result.** Progress updates, work reports, portfolios, teammate shares, internal demos — hand it over as one link or file.
- **You vibe-code your apps and tools.** Already using a coding agent? Let the same agent make the video. No new tool to learn.
- **You never learned video editing.** Just keep the app running and talk to the agent — that's the whole workflow.

Nearly anywhere you need to show what you built, this gets you there. **Keep the app running, and just talk to your agent.**

---

## How to use it (3 easy steps)

**1. Keep your app running.** Just start your dev server as usual.
　e.g. `npm run dev` → `http://localhost:3000`

**2. Ask your agent.** In plain language.
　e.g. _"Make a demo video of the knowledge-search feature."_

**3. Get your video.** The agent drives the screen, records it, lays on subtitles and a cursor, compresses the boring waits, and hands you a finished `.mp4`.

Behind the scenes the agent follows a fixed order: **storyboard → your approval → one PoC scene → approval → capture all scenes → montage QA → final montage.** You just review the result and give feedback like _"the subtitle overlaps around 0:02"_ — and it re-renders that one scene.

> No re-shooting from scratch. Fix the one scene you don't like, in seconds.

---

## What the result looks like

It looks hand-recorded, but **every frame is composed by the script.** Here's what gets baked into the video:

![anatomy of a baked frame](assets/frame-anatomy.svg)

- **Subtitle bar** — a caption at the bottom explaining which feature you're showing.
- **Feature label** — the current feature's name, like "1. Knowledge search".
- **Smooth fake cursor** — the mouse glides and points to what's being clicked.
- **Zoom in/out** — the important part is enlarged to draw the eye.
- **Dead-air compression** — boring waits like "AI is analyzing" are sped through automatically. A 28-second wait becomes 3 seconds.

The finished video drops straight into a slide deck, a team channel, or a portfolio.

---

<br>

<div align="center"><sub>The rest is the how-it-works, install, workflow, and gotchas — detail for anyone who wants to <b>run the scripts by hand</b>. If you're happy letting the agent handle it, feel free to skip ahead.</sub></div>

<br>

---

## Why this exists

Recording a product demo by hand is a chore: you screen-record with Cap/OBS, fumble the mouse, wait 30 seconds staring at an LLM spinner, then cut it all in an editor — and re-shoot the whole thing when one subtitle is wrong.

This skill makes a coding agent do it **entirely in code**, so it's *repeatable* and *reviewable*:

- 🎥 **No screen recorder.** Playwright records the real app headlessly at 1920×1080.
- ✍️ **Overlays baked in code.** Subtitle bar, feature label, fake cursor, and zoom are injected as DOM/CSS — version them, tweak them, re-render for free.
- ⚡ **Dead-air auto-compressed.** LLM/loading waits are detected (not guessed) and sped up 6–9× by ffmpeg. A 28-second wait becomes 3 seconds.
- 🔁 **Second-level fixes.** "Text overlaps at 0:02" → change one line, re-render that one scene. No timeline scrubbing.
- 🤖 **Agent-agnostic.** One shared playbook + scripts, with a thin entry file for every major coding agent.

> Built and proven on a real 10-scene product feature demo (scenes 0–9 + a ~6.5-minute montage), same pipeline the original user approved for release.

---

## How it works

Your running app goes in, a finished `.mp4` comes out — no recorder in the loop.

![how it works](assets/pipeline.svg)

Three ideas make it work:

1. **The overlay lives on `<html>`, not `<body>`.** Zoom applies a `transform` to `body`, so a subtitle/cursor placed under `<html>` is immune to the zoom and stays pin-sharp.
2. **A fake SVG cursor with a CSS transition** stages the mouse — the real cursor is invisible in headless mode, and the transition *is* the cursor-smoothing you'd get from a recorder like Cap.
3. **LLM/loading waits are detected with `waitForFunction`**, and the elapsed `waitMs` is recorded so ffmpeg can compress exactly that window — nothing else.

![the dead-air trick](assets/speedup.svg)

---

## Run it yourself (quick start)

Talking to your agent is the default — but here's how to run the scripts by hand.

**Prerequisites:** Node.js 18+, `ffmpeg` on your `PATH`, and a Chromium-based browser (Chrome/Chromium/Edge — auto-detected).

```bash
# 1. Get the skill into your project (see per-agent install below), then:
mkdir -p /tmp/demoscratch && cd /tmp/demoscratch
npm i playwright-core
# Chrome is auto-detected on macOS/Linux/Windows. Override if needed:
#   export CHROME_PATH="/path/to/chrome"
# No system Chrome? Fall back to Playwright's bundled build:
#   npx playwright install chromium

# 2. Have your app running (the skill NEVER kills a server you started)
#    e.g. npm run dev  ->  http://localhost:3000

# 3. Ask your agent, in plain language:
#    "Make a demo video of the knowledge-search feature."
```

You can also run a scene capture directly:

```bash
SCR=/tmp/demoscratch APP=http://localhost:3000 LABEL="1. My feature" node cap_scene.js
# -> {"waitMs":12300,"webm":"/tmp/demoscratch/clips_raw/....webm"}

source scripts/postprocess.sh
speedup clips_raw/scene.webm clips/1_feature.mp4 12.3 40.1 9   # compress the wait window
montage clips/1_feature.mp4 check.png                          # 3×3 eyeball QA (never skip)
```

---

## Install for your agent

The skill ships one shared core (`scripts/`, `references/playbook.md`) plus a thin entry file per agent. Drop the whole folder into your project (or clone it), and your agent picks up its own file automatically.

![one skill, every coding agent](assets/agents.svg)

| Agent | Entry file it reads | Where to put it |
|---|---|---|
| **Claude Code** | `SKILL.md` | `~/.claude/skills/demo-video/` (or `.claude/skills/demo-video/` in a project) |
| **Cursor** | `.cursor/rules/demo-video.mdc` | project root |
| **Windsurf** | `.windsurfrules` | project root |
| **GitHub Copilot** | `.github/copilot-instructions.md` | project root |
| **Codex · Gemini CLI · Aider · Jules · Amp** | `AGENTS.md` | project root |
| **Any other agent** | point its rules file at `references/playbook.md` | — |

The one-liner installer copies the right files for you:

```bash
# from the repo root
./install.sh claude   /path/to/your/project     # or: cursor | windsurf | copilot | agents | all
```

Every entry file points at the same `scripts/` and `references/playbook.md`, so there's a single source of truth — no drift between agents.

---

## The workflow (fixed order — each step earns its place)

| # | Step | Why it's here |
|---|------|---------------|
| 1 | **Storyboard first, shoot after approval** | A per-scene table `[enter · action · input · zoom · speed-up window · subtitle · label]` prevents long re-shoot loops. |
| 2 | **Environment check** | Confirm the target server is alive with `curl`; **never kill a server the user started.** Install `playwright-core` + confirm `ffmpeg`. |
| 3 | **One PoC scene → approval** | Get the *tone* (subtitle style, cursor speed, zoom ratio) right on one scene before making ten. |
| 4 | **Capture scenes** | Copy `cap_scene.template.js`, replace only the `SEQUENCE` block. 3+ scenes → one `gen.js` taking a scene number. |
| 5 | **Post-process + montage QA** | Speed up the wait window → mp4 → **3×3 montage eyeball check** (subtitle overlap / wrong zoom don't show in metrics). |
| 6 | **Montage + real playback** | Concat with `-c copy`, spot-check frames, confirm with the user's *real playback*. That's the completion condition. |

Full detail — pitfall catalog, overlay parameters, the standard scene sequence, storyboard template, and cross-platform notes — lives in **[`references/playbook.md`](references/playbook.md)**.

---

## Non-negotiable pitfalls (all hit in production)

- **`await ctx.close()` before `browser.close()`** — otherwise the `.webm` is never flushed and you get an empty file.
- **`goto` with `waitUntil:'networkidle'`** — otherwise you film the initial loading render.
- **Never a fixed `sleep` for LLM waits** — response time varies every run; detect the result with `waitForFunction` and record `waitMs`.
- **Overlay must be a child of `<html>`** — under `<body>` it gets scaled by the zoom.
- **Speed-up on wait windows is mandatory** — 30s of un-sped LLM wait is when the viewer leaves.
- **Completion is a triple check** — montage eyeball + spot frames + user real playback. Automated metrics are secondary.

---

## Repository layout

```
demo-video-skill/
├── SKILL.md                          # Claude Code entry (bilingual trigger)
├── AGENTS.md                         # Codex / Gemini CLI / Aider / Jules entry
├── .cursor/rules/demo-video.mdc      # Cursor entry
├── .windsurfrules                    # Windsurf entry
├── .github/copilot-instructions.md   # GitHub Copilot entry
├── references/
│   └── playbook.md                   # full detail — the single source of truth
├── scripts/
│   ├── cap_scene.template.js         # scene-capture skeleton (cross-platform Chrome)
│   └── postprocess.sh                # ffmpeg recipes: speedup · montage · concat · spotcheck
├── examples/ask-docs/                # runnable worked example that produced the sample videos
│   ├── app.html · app.ko.html        #   self-contained demo app (EN / KO)
│   └── capture.js · capture.ko.js    #   the showcase capture scene (EN / KO)
├── assets/                           # diagrams + sample videos (EN *.svg·gif, KO *.ko.svg·*.ko.gif)
└── install.sh                        # copy the right entry files into your project
```

---

## FAQ

**Does this record my screen?** No. Playwright drives a headless browser and records *that* — your desktop, other windows, and your real cursor never appear.

**Will it touch my dev server?** No. The skill checks liveness with `curl` and is explicitly instructed never to kill a server you started.

**No Chrome installed?** Run `npx playwright install chromium` and it uses Playwright's bundled build. Set `CHROME_PATH` to force a specific browser.

**Windows?** The capture script is cross-platform. Run `postprocess.sh` under WSL or Git Bash (the ffmpeg filter strings are identical), or port the functions to PowerShell.

**My subtitles need CJK / emoji.** Use real Chrome (auto-preferred) for correct font rendering. On minimal Linux containers, install `fonts-noto-cjk`.

**Is this for motion-graphic teasers?** No — this is for *real screen-operation* demos. For animated/motion-graphic intros, use a different tool.

---

## Credits & license

Distilled from a real production run of an AI product feature demo. Contributions welcome — open an issue or PR.

Released under the [MIT License](LICENSE).
