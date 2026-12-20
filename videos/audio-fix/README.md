# Noah — "Mac audio acting up?" vertical short

45.5 s · 1080×1920 · 30 fps · with voiceover (`voiceover.wav`, made in Clipchamp). Final cut: `noah-audio-fix-short.mp4`.

Flow (modelled on the light, kinetic-type Shorts style: floating tilted UI cards, word pops, pill logo slam, end card):

| Time | Scene |
|---|---|
| 0–4.1 | Hook — "is your Mac's **Audio** acting up?" over floating error cards |
| 4.1–11 | The 4 symptoms: no sound, dead mic on Zoom/Teams, AirPods crackle, audio out of sync |
| 11–20.9 | "the cause is *hidden*" — coreaudiod stalled, wrong input, mic permission, sample-rate mismatch, Bluetooth call mode |
| 20.9–23.3 | "so let **Noah** handle it." |
| 23.3–34.4 | Light Noah app demo: type problem → investigate → Situation / Checked / Would do → approve → fixed + live mic meter |
| 34.4–38.85 | You describe → Noah investigates → You approve → Noah fixes it |
| 38.85–45.5 | CTA: Describe it. *Approve it. Done.* · onnoah.app |

## Edit & re-render
- `index.html` — the whole animation (open in a browser for a live looping preview). Copy, timings (`data-in`/`data-out`) and colours live here.
- `render.js` — `node render.js <frames-dir> 30` renders every frame with Playwright.
- `sfx.py` — `python3 sfx.py <frames-dir>/sfx.json audio.wav` builds the pad + UI sound effects.
- Mix & encode: voiceover on top, music ducked under it (sidechain), loudness normalised to -14 LUFS:
  `ffmpeg -framerate 30 -i <frames>/%05d.jpg -i voiceover.wav -i <frames>/music.wav -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=3,apad=whole_dur=45.5,asplit=2[vo][sc];[2:a]volume=0.55[mus];[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]" -map 0:v -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -t 45.5 noah-audio-fix-short.mp4`
