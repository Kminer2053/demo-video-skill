# Example: "Ask Docs" — reproduce the sample video

This is the exact worked example that produced [`assets/demo.gif`](../../assets/demo.gif) in the
main README. It's the skill demoing itself: a small self-contained web app + the capture script
that drives it.

- **`app.html`** — a self-contained "AI knowledge search" demo app. Its Search button simulates a
  ~3.5s LLM latency (`setTimeout`), which is the dead-air the skill compresses.
- **`capture.js`** — the showcase scene: intro subtitle → fake cursor + real typing → detected LLM
  wait → result → zoom → outro. Emits `{ waitMs, webm }`.
- **`app.ko.html` · `capture.ko.js`** — the Korean-localized variant that produced
  [`assets/demo.ko.gif`](../../assets/demo.ko.gif) (used in the Korean [README.md](../../README.md)).
  Same flow, Korean UI and subtitles. Serve `app.ko.html` and run `capture.ko.js` the same way.

## Reproduce it

```bash
cd examples/ask-docs
npm i playwright-core
# no system Chrome? -> npx playwright install chromium

# 1) serve the app
python3 -m http.server 4599 &      # http://localhost:4599/app.html

# 2) capture (Chrome auto-detected; override with CHROME_PATH)
APP=http://localhost:4599/app.html node capture.js
#   -> {"waitMs":4345,"webm":".../clips_raw/xxxx.webm"}

# 3) post-process: trim the intro, speed up the detected wait window ~6×, export mp4
#    (timestamps come from a quick `montage` pass — see scripts/postprocess.sh)
W=$(ls clips_raw/*.webm)
ffmpeg -y -i "$W" -filter_complex "
[0:v]trim=1.2:9.3,setpts=PTS-STARTPTS[v1];
[0:v]trim=9.3:11.3,setpts=(PTS-STARTPTS)/6[v2];
[0:v]trim=11.3:23.5,setpts=PTS-STARTPTS[v3];
[v1][v2][v3]concat=n=3:v=1[v]" -map "[v]" -r 30 -c:v libx264 -pix_fmt yuv420p demo.mp4

# 4) (optional) make the README GIF
ffmpeg -y -i demo.mp4 -vf "fps=15,scale=960:-1:flags=lanczos,palettegen=stats_mode=diff" palette.png
ffmpeg -y -i demo.mp4 -i palette.png -lavfi "fps=15,scale=960:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3" demo.gif
```

> The exact `trim`/speed-up timestamps depend on your machine's typing speed and LLM latency —
> run a `montage` pass first (`scripts/postprocess.sh`) to read the real window off the frames, as
> the playbook prescribes. Don't hardcode blindly.

For your own app, copy `scripts/cap_scene.template.js` instead and replace only the SEQUENCE block.
