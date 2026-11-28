# Noah × Byte — "My PC Was Acting Weird… So I Tried This"

A ~21-second, 9:16 animated UGC short for Noah (onnoah.app). It stars **Byte**, an original 3D robot
creator. Everything for this video lives in this folder; no earlier videos or files were changed.

## Deliverables (`deliverables/`)

| File | What |
|---|---|
| `noah-byte-animated-ugc.mp4` | Final video: 1080×1920, 30 fps, H.264 + AAC, ~21.5 s, -14 LUFS |
| `noah-byte-character-reference.png` | Official Byte reference (hero pose, 6 expressions, thumbs-up, palette) |
| `noah-byte-ugc-thumbnail.png` | Dedicated 1080×1920 Shorts thumbnail ("WHY IS MY PC DOING THIS?!") |
| `noah-byte-ugc-thumbnail-landscape.png` | 1280×720 YouTube thumbnail |
| `audio/` | Master mix + stems (voice, music, sfx) and the five dialogue lines |

## How it was made

- **Byte is real 3D.** He's built in three.js (`src/byte/Byte.tsx`) with physically based clear-coat
  materials, image-based lighting and soft shadows, and he's rendered frame by frame inside Remotion
  (`@remotion/three`). There is **one** model. Every shot, the facecam, the thumbnails and the reference
  sheet all use the same component, so Byte looks identical everywhere.
  - His face is a glowing screen inside a glossy visor (`src/byte/face.ts`): eyes, lids, brows,
    mouth and blush are drawn per frame, so the expressions animate.
  - Animation is keyframed (`src/byte/poses.ts`, `src/anim.ts`). He has articulated arms, fingers and
    a thumb, plus natural blinks, eye darts, breathing, talking head-bobs and a springy antenna.
  - **Lip sync** is driven by the actual dialogue audio, using a per-frame loudness envelope.
- **Voice:** Kokoro-82M local neural TTS (voice `am_puck`, speed 1.2), one voice for every line.
  Word timings come from faster-whisper, and it transcribes all five lines correctly.
- **Music and SFX** are original, synthesized in `scripts/build_audio.py`. The music ducks under the
  dialogue, and the SFX cues are placed from the word timings.
- **Product UI is genuine.** Scenes 3–4 use the real Noah screenshots from the repo root
  (`IMG_0583/85/86/88/93/94`, copied to `public/ui/`). The only additions are camera zooms,
  highlight boxes and markers, and a pointer moving to the real "Go ahead" button in the real
  "Can Noah do this?" dialog. The flow shown is the recorded one: plan → approval dialog →
  "Approved: Action approved".
- The monitor in the 3D office only shows a generic boot screen, a generic cluttered desktop and the
  real Noah screenshots. The app icons are generic shapes. There are no third-party logos.

### Why not Higgsfield?
The project has a configured Higgsfield MCP, but its balance was **0 credits (free plan)**, so no
images, video or voice could be generated there. The pipeline above needs no credits and keeps Byte
100% consistent. If you'd like generated, film-style footage later, top up Higgsfield and use
`out/stills/ByteReference-0.png` as the single image reference for every image-to-video call.

## Storyboard as built (frames @30 fps)

| Scene | Frames | Content |
|---|---|---|
| 1 Hook | 0–97 | Selfie; frustrated Byte, comedic snap-zoom on "mind of its own" |
| 2 Problem | 98–216 | Whip-pan to the PC: boot, windows pile up, app icons burst out; jump-cut back to confused Byte pointing at it |
| 3 Noah | 217–336 | Byte points at Noah on the monitor, the camera pushes into the screen, then the real UI: checks running → situation explained (Byte facecam below) |
| 4 Control | 337–467 | Real findings → real recommendations → real approval dialog, "Go ahead" clicked → "Approved" |
| 5 CTA | 468–645 | Selfie; sincere → smug → thumbs-up push-in; branded end card (NOAH / FREE PC CHECK / Describe it. Approve it. Done. / onnoah.app) |

## Rebuild

```bash
npm install
# voice (needs ~/.venv-tts with kokoro-onnx + faster-whisper, models in ~/tts-models)
~/.venv-tts/bin/python scripts/gen_voice.py audio-src/voice am_puck 1.2
~/.venv-tts/bin/python scripts/align.py audio-src/voice
~/.venv-tts/bin/python scripts/build_audio.py   # timeline + music + sfx + mix
./scripts/normalize_audio.sh                     # -14 LUFS
npx remotion render src/index.ts NoahByteUGC out/noah-byte-animated-ugc.mp4 --gl=swangle --crf=17 --audio-bitrate=320k
node scripts/render-stills.mjs ThumbnailShorts out/stills 0
node scripts/render-stills.mjs ThumbnailLandscape out/stills 0
node scripts/render-stills.mjs ByteReference out/stills 0
```

`--gl=swangle` is required on GPU-less machines. Preview everything with `npm run studio`.

---

# Episode 2 — "DON'T DELETE THAT!" (23 s)

Composition `NoahByteDontDelete` · source in `src/dontdelete/` · deliverables in
`deliverables/dont-delete-that/`. Episode 1's composition, audio and deliverables are unchanged. The
shared components (`Byte`, `Stage`, `Captions`, `anim`) gained **optional** props, and their defaults
keep episode 1 identical.

| File | What |
|---|---|
| `noah-byte-dont-delete-that.mp4` | 1080×1920, 30 fps, H.264 + AAC, 23.0 s, -14 LUFS |
| `noah-byte-dont-delete-that-thumbnail.png` | Dedicated 1080×1920 Shorts thumbnail |
| `noah-byte-dont-delete-that-thumbnail-landscape.png` | 1280×720 YouTube thumbnail |
| `noah-byte-character-reference.png` | The same official Byte reference (same 3D model, unchanged) |
| `audio/` | Master mix, voice/music/sfx stems, the five dialogue lines |

## Storyboard as built (frames @30 fps)

| Scene | Frames | Content |
|---|---|---|
| 1 Warning | 0–127 | Selfie. "DON'T DELETE THAT!" title, a generic *Storage almost full* alert pops on the monitor (the camera pans to it), shocked Byte, then a manic push-in on "delete… everything!" |
| 2 Comedy | 127–229 | Folders and files burst out of the PC. Byte grabs at them and dangles a "Stuff" folder over a trash bin, then grabs **IMPORTANT STUFF**, then freeze-frame with record scratch (the music stops), a desaturated zoom on his eyes and a "DON'T DELETE THAT!" stamp. "Wait! Maybe not everything!" |
| 3 Takeaway | 229–372 | He sets the folder down and the loose files organize into a neat grid. "DON'T DELETE RANDOM FILES. / CHECK FIRST." He points at the PC and whips the camera to it |
| 4 Noah | 372–504 | The monitor shows real Noah, then the genuine UI: *Checking disk space* → *Measure the common large disk consumers / Find the largest individual files* → findings (*C: drive free 58 GB / 476 GB*, *Old FL Studio ~12 GB*) → recommendations (*Clear temp files…*, *Reclaim old FL Studio installers*) |
| 5 Control + CTA | 504–690 | Selfie. The genuine "Can Noah do this?" approval dialog, with "Go ahead" clicked on "approve". Thumbs-up push-in, then the end card (NOAH · FREE PC CHECK · Describe it. Approve it. Done. · onnoah.app) on screen for ~3.3 s |

## Product accuracy

All Noah UI comes from the real screenshots in the repo root (`IMG_0585`, `IMG_0587`, `IMG_0588`,
`IMG_0593`). Every storage finding and recommendation shown is one Noah actually produced in that
recorded session. Nothing is invented, and nothing implies an automatic cleanup: changes happen only
after the approval dialog. The "Storage almost full" alert and the file-manager window on Byte's PC
are generic, unbranded illustrations of *his* computer. They are not Noah UI and are not presented as
Noah results.

## Rebuild

```bash
~/.venv-tts/bin/python scripts/gen_voice.py audio-src/dont-delete am_puck 1.1 audio-src/dont-delete/lines-script.json
~/.venv-tts/bin/python scripts/align.py audio-src/dont-delete
~/.venv-tts/bin/python scripts/build_audio_dont_delete.py
./scripts/normalize_audio.sh public/audio/dont-delete/mix.wav
npx remotion render src/index.ts NoahByteDontDelete out/noah-byte-dont-delete-that.mp4 --gl=swangle --crf=17 --audio-bitrate=320k
node scripts/render-stills.mjs DontDeleteThumbShorts out/dd 0
node scripts/render-stills.mjs DontDeleteThumbLandscape out/dd 0
```

---

# Episode 3 — "I WAS ABOUT TO REPLACE MY PC!" (26.3 s)

Composition `NoahByteReplacePC` · source in `src/replacepc/` · deliverables in `deliverables/replace-my-pc/`
(video, Shorts + landscape thumbnails, character reference, audio, `seo.md`). It uses the same 3D Byte as
episodes 1–2, and episodes 1–2 are untouched.

**Noah UI:** the real screenshots `IMG_0585/0588/0593/0594` are re-themed to the light Noah look by
`scripts/light_theme.py` (output in `public/ui-light/`). Only colour changes; every pixel stays in place,
so all text, findings and controls are exactly what Noah showed. The story uses Noah's real diagnosis
("loading seven programs at every startup plus a busy background load"), its real recommendations, and
the real approval → "Approved: Action approved" sequence. It makes no claims about guaranteed speed-ups or
avoiding a new PC. The shopping page and "$$$$" price tag are generic illustrations with no retailer and
no real price.

```bash
~/.venv-tts/bin/python scripts/gen_voice.py audio-src/replace-pc am_puck 1.12 audio-src/replace-pc/lines-script.json
~/.venv-tts/bin/python scripts/align.py audio-src/replace-pc      # then fix "NOAA" -> "Noah" in lines.json (caption text only)
~/.venv-tts/bin/python scripts/build_audio_replace_pc.py && ./scripts/normalize_audio.sh public/audio/replace-pc/mix.wav
~/.venv-tts/bin/python scripts/light_theme.py public/ui-light public/ui/IMG_0585.jpeg public/ui/IMG_0588.jpeg public/ui/IMG_0593.jpeg public/ui/IMG_0594.jpeg
npx remotion render src/index.ts NoahByteReplacePC out/noah-byte-replace-my-pc.mp4 --gl=swangle --crf=17 --audio-bitrate=320k
```
