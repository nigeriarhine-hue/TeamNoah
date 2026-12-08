# Noah — 20s YouTube Short

| File | What it is |
|---|---|
| `noah-short-20s.mp4` | Final video, 1080×1920, 30 fps, 20 s, no audio (add a track in YouTube Studio or your editor) |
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
