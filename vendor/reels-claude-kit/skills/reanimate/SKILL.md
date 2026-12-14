---
name: "reanimate"
description: "Clone an animation from a reference (screen recording, mp4/mov, gif, Lottie, live site) frame by frame into HTML/CSS/JS or a HyperFrames scene, verify it against the reference, and save it to the reels-animation-library for reuse in Reels."
---

# reanimate (wrapper for Reels work)

License note: the cloning scripts belong to the open-source reanimate project (MIT, by Niaz Morshed) and are downloaded at runtime; this file is only a wrapper.

Based on the open-source skill https://github.com/NiazMorshed2007/reanimate (MIT, by Niaz Morshed). This wrapper fetches its scripts and reference docs at runtime and adds an animation library so cloned animations can be reused in later videos.

The user makes vertical videos (1080x1920, 30 fps) and renders motion graphics with HyperFrames (HTML -> MP4, `npx hyperframes render`). Talk to the user in their language (Russian by default), simply.

## 0. Get the scripts (every session)

The scripts and `references/` docs are not stored in this skill. Fetch them first:

```bash
[ -d /tmp/reanimate ] || git clone --depth 1 https://github.com/NiazMorshed2007/reanimate /tmp/reanimate
SKILL=/tmp/reanimate/skills/reanimate
bash $SKILL/scripts/setup.sh   # needs bun; installs playwright, ffmpeg-static, pixelmatch; prints "ready"
```

`<skill>` below means `/tmp/reanimate/skills/reanimate`. If bun is missing, install it (`npm i -g bun` or the bun.sh installer). If setup cannot download its dependencies, fall back to the system ffmpeg for frame extraction (`ffmpeg -i in.mp4 -vf fps=15,crop=... frames/%04d.png`) and do the comparison by viewing frames side by side; say that the numeric comparison was not available.

## What "done" means

Pick the fidelity level from the user's words and state it in the first message.

| Level | When | Must match | May differ |
|---|---|---|---|
| motion-faithful (default) | "clone this animation", "same as in this reel" | trigger, sequence, stagger, timing of every step (±80 ms), easing family, direction and distance relative to element size, layout proportions | copy, colours, fonts, images |
| pixel-faithful | "match it exactly", "1:1" | all above plus fonts, sizes, colours, spacing, radii, shadows; mean frame mismatch ≤ 2 % | nothing not asked to change |
| mixed | "like this but with my text/colours" | cloned parts at one level above | the additions |

The user can narrow the target to one element or a time range ("0:03 to 0:05"). Clone exactly that.

## Workflow

Keep working files in `.reanimate/<name>/` in the project folder.

1. **Scope.** Write Target (file + time range + which element), Destination (default: a HyperFrames composition at 1080x1920, 30 fps), Fidelity at the top of `.reanimate/<name>/spec.md`.
2. **Capture the reference.** Read `<skill>/references/capture.md`.
   - Video or gif (the usual case): `bun <skill>/scripts/frames.ts --in file --probe`, then `frames.ts --in file --out ref/frames --fps 15..30 --start … --end … --crop …`. Crop out phone UI, captions you are not cloning, cursor and browser chrome.
   - Website: `capture.ts --url … --out ref --selector … --trigger load|scroll|hover|click|none --duration … --track "…"`.
   - Lottie / Rive: the file is the spec; read it.
   - Then `bun <skill>/scripts/sheet.ts filmstrip --frames ref/frames --out ref/sheets` and look at every sheet.
3. **Motion spec.** Fill `spec.md` using `<skill>/references/analysis.md`: one row per element per property (trigger, start, duration, delay/stagger, from → to, easing). No "?" left.
4. **Build.** Follow `<skill>/references/implementation.md`. For Reels, build it as a self-contained HTML/CSS/JS scene usable by HyperFrames, sized 1080x1920, with text and colours as parameters (CSS variables or a config object) so it can be reused with other content. Keep important content inside the Reels safe zone (avoid roughly the bottom 20 % and right 15 %).
5. **Verify, fix, repeat.** Render or capture the clone with the same fps, crop and duration, then run `compare.ts`, `sheet.ts compare` and `easing.ts` as described in `<skill>/references/verify.md`. Look at the compare sheets every round. Change the smallest thing the evidence points at. Up to 5 rounds; report anything still failing with numbers and a reason.
6. **Save to the animation library** (see below).
7. **Report** in the user's language: what was cloned, fidelity level, where the files are, a short table of the last compare round, residual deviations.

## Animation library (this is how animations are "remembered")

After a clone passes, save it into the **reels-animation-library** skill so future edits can reuse it without re-analysing the reference. Follow that skill's section "Adding new animations to the library": folder `SKILL_DIR/library/NN-name/` with `index.html` (links `../shared/apple.css` and `../shared/icons.js`, paused GSAP timeline in `window.__timelines["main"]`, `data-duration` on `#root`), `spec.md`, `notes.md`, `preview.mp4`, plus entries in `catalog.json`, `INDEX.md`, the gallery `index.html` and the Catalog table of its SKILL.md. In `notes.md` describe what the animation does and what is parameterised; do not store the reference file itself.

If reels-animation-library is not installed, keep the library in `~/ReelsStudio/library-extra/` with the same layout. Before cloning something new, check the catalog: if a matching animation already exists, reuse or adapt it instead of cloning again.

## Pitfalls

- Different crop or fps between reference and clone: fix the capture before touching code.
- Do not judge from first and last frames only; easing lives in the middle frames.
- Fonts: for motion-faithful work ignore text pixels; for pixel-faithful load the same font, and check it supports Cyrillic.
- Screen recordings of a phone have UI overlays and compression noise: crop them and raise `--pixel-threshold` to about 0.15.
- JS springs: tune by overshoot and settle time from `easing.ts`.
- Reference reels are for studying motion only. Do not copy other creators' footage, music or logos into the user's videos.