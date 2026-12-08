# Noah — 20s YouTube Short

| File | What it is |
|---|---|
| `noah-short-20s-with-audio.mp4` | **Upload this one.** 1080×1920, 30 fps, 20 s, with voiceover, music and sound effects, mixed to −14 LUFS |
| `noah-short-20s.mp4` | Same video with no audio |
| `audio/voiceover.wav` | Voiceover stem only (Kokoro TTS, voice `af_heart`, Apache-2.0 model) |
| `audio/music-and-sfx.wav` | Music bed and sound effects without the voice. Original, generated in code, so it's royalty-free |
| `noah-short.html` | The live animation the video was rendered from. Open it in a browser to preview; click to restart |
| `thumbnails/short-cover-why-so-slow-1080x1920.png` | Shorts cover: the problem hook |
| `thumbnails/short-cover-done-1080x1920.png` | Shorts cover: the result |
| `thumbnails/thumbnail-landscape-1280x720.png` | Standard 16:9 thumbnail, for the channel page or a long-form version |

## Scenes

| Time | Scene |
|---|---|
| 0–3 s | "My PC feels slow" is typed and sent; symptom chips pop out. "Sound familiar?" |
| 3–6.6 s | "Noah gets to work": the diagnostics checklist ticks off, with stat chips popping out |
| 6.6–10.4 s | "Finds the real cause": situation card, then four stat tiles fly out |
| 10.4–13.8 s | "A plan you can actually read": four numbered steps and the action button |
| 13.8–16.4 s | "Nothing happens until you say go": approval dialog, Go ahead → Approved |
| 16.4–18.6 s | "Done.": teal check burst with the results |
| 18.6–20 s | Noah mark draws in, tagline, "Keep Noah all year" |

All figures come from the app screenshots in the repo root (IMG_0583–0595).

## Re-render

Open `noah-short.html?render` in Playwright, call `seek(t)` for each frame (t = i/30, i = 0…599),
screenshot each frame at 1080×1920, then pipe the frames into ffmpeg (`-framerate 30 -c:v libx264 -pix_fmt yuv420p`).

## Voiceover script

| At | Line |
|---|---|
| 0.35 s | My PC feels slow. Sound familiar? |
| 3.15 s | Noah runs real diagnostics. Not guesses. |
| 6.75 s | It finds the real cause. Seven startup apps, and twelve gigs of junk. |
| 10.55 s | Then gives you a plan, in plain English. |
| 13.95 s | And nothing happens until you say go. |
| 16.55 s | Done. Your PC, lighter. |
| 18.95 s | Noah. |

Music: 120 BPM, C–G–Am–F, with kick, clap, hats, pulsing bass, a plucked arpeggio and a pad.
It ducks under the voice, with whooshes on scene cuts, blips on pop-ins, ticks on the checklist,
a chime on "Done." and a final hit on the logo.

---

# Short #2 — Startup apps (26 s)

| File | What it is |
|---|---|
| `noah-short-startup-apps.mp4` | **Upload this one.** 1080×1920, 30 fps, 26 s, with voiceover, music and sound effects |
| `noah-short-startup-apps.html` | The animation it was rendered from |
| `thumbnails/startup-apps-cover-1080x1920.png` | Shorts cover |
| `thumbnails/startup-apps-landscape-1280x720.png` | 16:9 thumbnail |
| `SEO-startup-apps.md` | Title, description, tags, hashtags, pinned comment |

| Time | Scene | Voiceover |
|---|---|---|
| 0–3.2 s | Boot screen stuck "Starting up…", with chips popping out | Slow from the second you turn it on? |
| 3.2–7.6 s | Startup apps list (Battle.net, Teams, Avid Link, Edge, +3) and a "7" badge | The usual culprit: startup apps. This PC had seven. |
| 7.6–11.4 s | Processor / Memory / Disk meters spike (illustrative) | They all fight for your PC at once, then keep running. |
| 11.4–16.8 s | **The manual way** (5 Task Manager steps) **vs. With Noah** (one sentence) | By hand? Task Manager, Startup tab, then google every name. / With Noah, you just say what's wrong. |
| 16.8–20.4 s | Noah's plan, then Go ahead → Approved | Noah asks before turning anything off. |
| 20.4–23.6 s | Startup toggles: Teams switches off, the rest stay on | Teams no longer launches at boot. You choose what stays. |
| 23.6–26 s | Noah end card | Noah. Finds what's actually wrong. |
