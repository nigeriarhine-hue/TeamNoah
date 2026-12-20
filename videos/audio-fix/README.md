# Noah — "Mac audio acting up?" vertical short

40 s · 1080×1920 · 30 fps. Final cut: `noah-audio-fix-short.mp4`.

Flow (modelled on the light, kinetic-type Shorts style: floating tilted UI cards, word pops, pill logo slam, end card):

| Time | Scene |
|---|---|
| 0–4.6 | Hook — "is your Mac's **Audio** acting up?" over floating error cards (broken, crackling audio) |
| 4.6–11.2 | The 4 symptoms: no sound, dead mic on Zoom/Teams, AirPods crackle, audio out of sync |
| 11.2–17 | "the cause is *hidden*" — coreaudiod stalled, wrong input, mic permission, sample-rate mismatch, Bluetooth call mode |
| 17–19.4 | "so let **Noah** handle it." |
| 19.4–31.4 | Light Noah app demo: type problem → Noah investigates → Situation / What Noah checked / What Noah would do → approve → fixed + live mic meter |
| 31.4–35.4 | You describe → Noah investigates → You approve → Noah fixes it |
| 35.4–40 | CTA: Describe it. *Approve it. Done.* · onnoah.app |

## Edit & re-render
- `index.html` — the whole animation (open in a browser for a live looping preview). Copy, timings (`data-in`/`data-out`) and colours live here.
- `render.js` — `node render.js <frames-dir> 30` renders every frame with Playwright.
- `sfx.py` — `python3 sfx.py <frames-dir>/sfx.json audio.wav` builds the pad + UI sound effects.
- Encode: `ffmpeg -framerate 30 -i <frames-dir>/%05d.jpg -i audio.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest noah-audio-fix-short.mp4`
