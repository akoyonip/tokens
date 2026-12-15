# Video Studio: Three.js + Remotion

Make 3D animated videos. Three.js (via React Three Fiber) draws the 3D scenes. Remotion handles the timeline, captions, audio and MP4 rendering.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Opens Remotion Studio (live preview and timeline) at http://localhost:3000 |
| `npm run render` | Renders `Scene3D` to `out/scene3d.mp4` using the GPU (`--gl=angle`) |
| `npm run render:swiftshader` | Same render on the CPU, for servers with no GPU |
| `npm run still` | Renders one frame to a PNG |
| `npm run transcribe -- public/voice.mp3` | Turns speech into word-timed `public/captions.json` with local Whisper (no API key) |

Render other compositions with `npx remotion render Scene3DVertical out/vertical.mp4`.
Override props like this: `--props='{"title":"My video","color":"#00d4ff","captionsFile":"captions.json","audioFile":"music.mp3"}'`.

## Layout
- `src/Root.tsx`: lists the compositions (1920x1080 and 1080x1920 at 30fps, 10s)
- `src/Scene3D.tsx`: stacks `<ThreeCanvas>` (3D), title overlay, captions and `<Audio>`
- `src/components/SpinningShape.tsx`: sample 3D object
- `src/components/Captions.tsx`: TikTok-style captions that highlight each word (`@remotion/captions`)
- `public/`: assets (`music.mp3` is a placeholder tone; `captions.json` is sample captions)

## Rules for 3D in Remotion
1. **Animate only from `useCurrentFrame()`.** Do not use R3F's `useFrame` or clock time. Remotion renders frames out of order and in parallel.
2. Load models with drei's `useGLTF` / `useTexture` (files go in `public/`, loaded with `staticFile()`). Use `@remotion/three`'s `useOffthreadVideoTexture` for video textures.
3. To use SRT/VTT subtitles, convert them with `parseSrt` / `parseVtt` from `@remotion/captions`.

Installed: remotion 4.0.547, @remotion/three, @remotion/captions, @remotion/media-utils, @remotion/install-whisper-cpp, three 0.187, @react-three/fiber 9, @react-three/drei 10, React 19, TypeScript.

## Finished Shorts (1080×1920)
| Video | Composition | Source | Rebuild |
|---|---|---|---|
| `out/jun-50-pesos.mp4`: ₱50 → ₱500,000 (Taglish, 3D) | `Jun50Pesos` | `src/jun/`, `shorts/jun-50-pesos/` | `npm run jun:voice && npm run jun:audio && npm run jun:render` |
| `out/scatter-near-miss.mp4`: Bakit Laging Dalawa Lang ang Scatter? (Taglish, 3D) | `ScatterNearMiss` | `src/scatter/`, `shorts/scatter-near-miss/` | `npm run scatter:voice && npm run scatter:audio && npm run scatter:render` |
| `out/sale-signs.mp4`: Why SALE Signs Make You Poorer (English, flat 2D) | `SaleSigns` | `src/sale/`, `shorts/sale-signs/` | `npm run sale:voice && npm run sale:audio && npm run sale:render` |
| `out/payslip-machine.mp4`: INSIDE THE MACHINE, How Your Payslip Actually Works (English, 3D) | `PayslipMachine` | `src/payslip/`, `shorts/payslip/` | `npm run payslip:voice && npm run payslip:audio && npm run payslip:render` |
| `out/pnp-sagad-sa-loan.mp4`: Sagad sa Loan, a Patrolman with a wife and child + 3 steps out (Tagalog, flat 2D, 2:40) | `PnpSagadSaLoan` | `src/pnp/`, `shorts/pnp-loan/` | `npm run pnp:voice && npm run pnp:audio && npm run pnp:render` |
| `out/sangla-atm.mp4`: Sangla-ATM (Tagalog, flat 2D, 2:04) | `SanglaAtm` | `src/sangla/`, `shorts/sangla-atm/` | `npm run sangla:voice && npm run sangla:audio && npm run sangla:render` |
| `out/aspin-bantay.mp4`: The Aspin Who Waited at the Jeepney Stop (English, ElevenLabs voice, flat 2D) | `AspinBantay` | `src/aspin/`, `shorts/aspin/` | `npm run aspin:voice && npm run aspin:audio && npm run aspin:render` (voice takes come from ElevenLabs; see shorts/aspin/docs) |
| `out/parrot-ramon.mp4`: The Parrot Who Learned the Wrong Name (English, flat 2D, ElevenLabs voice) | `ParrotRamon` | `src/parrot/`, `shorts/parrot/` | `npm run parrot:voice && npm run parrot:audio && npm run parrot:render` |
| `out/parrot-ramon-tl.mp4`: Kiko at si Ramon (Tagalog, flat 2D, ElevenLabs voice) | `ParrotRamonTL` | `src/parrot-tl/`, `shorts/parrot-tl/` | `npm run parrot-tl:voice && npm run parrot-tl:audio && npm run parrot-tl:render` |
| `out/isang-rosas.mp4`: Isang Rosas Tuwing Linggo (Tagalog, flat 2D, ElevenLabs voice, plot twist) | `IsangRosas` | `src/rosas/`, `shorts/rosas/` | `npm run rosas:voice && npm run rosas:audio && npm run rosas:render` (word timings from ElevenLabs Scribe: shorts/rosas/build/words*.json) |
| `out/batang-hindi-bumabati.mp4`: Ang Batang Hindi Bumabati (Tagalog, flat 2D, ElevenLabs voice, 3 plot twists) | `BatangHindiBumabati` | `src/guwardiya/`, `shorts/guwardiya/` | `npm run guwardiya:voice && npm run guwardiya:audio && npm run guwardiya:render` (word timings from ElevenLabs Scribe: shorts/guwardiya/build/words*.json) |
| `out/pangalawang-baso.mp4`: Ang Pangalawang Baso (Tagalog, flat 2D, ElevenLabs voice, 16 twists, 2:59) | `PangalawangBaso` | `src/yelo/`, `shorts/yelo/` | `npm run yelo:voice && npm run yelo:audio && npm run yelo:render` (word timings from ElevenLabs Scribe: shorts/yelo/build/words*.json) |
| `out/tsinelas-na-laging-isa.mp4`: Ang Tsinelas na Laging Isa (Tagalog, flat 2D, ElevenLabs "Kuya Pedro Penduko", 8 twists, 2:13) | `TsinelasNaLagingIsa` | `src/tsinelas/`, `shorts/tsinelas/` | `npm run tsinelas:voice && npm run tsinelas:audio && npm run tsinelas:render` (word timings from ElevenLabs Scribe: shorts/tsinelas/build/words*.json) |
| `out/shoebox-love-story.mp4`: Ang Shoebox na Nagdala ng Asawa (true story of Tyrel Wolfe & Joana Marchan; Tagalog, flat 2D, Kokoro voice, 2:22; sources in shorts/shoebox/script.md) | `ShoeboxLoveStory` | `src/shoebox/`, `shorts/shoebox/` | `npm run shoebox:voice && npm run shoebox:audio && npm run shoebox:render` |
| `out/tandang-ayaw-tumilaok.mp4`: Ang Tandang na Ayaw Tumilaok (Tagalog comedy, flat 2D, Kokoro voice, 3 twists, 1:18) | `TandangAyawTumilaok` | `src/tandang/`, `shorts/tandang/` | `npm run tandang:voice && npm run tandang:audio && npm run tandang:render` |
| `out/santa-pamasko-loop.mp4`: I-Pause Mo: Pamasko ni Santa (soft clay 3D Santa, seamless 20 s pause-game loop; every rest lands on ₱20) | `SantaPamasko` | `src/santa/`, `shorts/santa/` | `npm run santa:build && npm run santa:render` (3D: swiftshader, concurrency 1) |

- Setup: `npm install`. Voice steps need Python with `kokoro-onnx`, `phonemizer`, `espeakng_loader`, `soundfile`, `scipy`, and the Kokoro model files in `~/.entire-history-studio/kokoro/` (`kokoro-v1.0.onnx`, `voices-v1.0.bin`).
- On machines without a GPU, render 3D compositions with `--gl=swiftshader --concurrency=1 --image-format=png` (`npm run jun:render:cpu`, `scatter:render:cpu`, `payslip:render:cpu`): parallel CPU rendering produced tiled, glitched frames.
- `scripts/find_tiled.py <video>` scans a render for that glitch (very dark frames can be false positives).
- Fonts: Inter, Poppins and JetBrains Mono (SIL Open Font License); FreeSerif (GPL with font exception).
- Before publishing: confirm the 1553 helpline is still free and 24/7, and fact-check the claims listed in each `shorts/*/script.md`.
| `out/aling-bansa-ang-mananalo.mp4`: Aling Bansa ang Mananalo? (original country-ball ring elimination simulation, 176 UN members, 80 s; flags: flag-icons MIT) | `CountrySurvival` | `src/countries/`, `shorts/countries/` | `npm run countries:build && npm run countries:render` |
| `out/fiesta-ng-pilipinas.mp4`: Fiesta ng Pilipinas (one festival per province, Batanes to Sulu; map fly-over, Kokoro voice, 1:24; sources in shorts/fiesta/script.md) | `FiestaMap` | `src/fiesta/`, `shorts/fiesta/` | `npm run fiesta:build && npm run fiesta:render` |
| `out/ph-last-24-hours.mp4`: What Happened in 24 Hours Across the Philippines (Nov 30 – Dec 1, 2026; 20 stories on a map, English VO; sources in shorts/ph24/script.md) | `PhNews24` | `src/ph24/`, `shorts/ph24/` | see shorts/ph24/build |
| `out/presidente.mp4`: Presidente ("what if" job card, twist: TODA president; line-art, 2:25; voice: DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial) | line-art SVG film | `lineart/presidente/`, `lineart/commuter-kit/`, `shorts/presidente/` | capture `film.html?debug` with line-art-animation `scripts/capture.ts` |
| `out/ang-kampana.mp4`: Ang Kampana ("what if" lie-detecting bells, twist: Isko's bell has no clapper; line-art, 2:07; voice: DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial) | line-art SVG film | `lineart/kampana/`, `lineart/presidente/props.ts`, `lineart/commuter-kit/`, `shorts/kampana/` | capture `film.html?debug` with line-art-animation `scripts/capture.ts` |
| `out/ai-race-to-space.mp4`: What If a Tech Billionaire Took the AI Race to Space? (3D Blender/Eevee explainer, fictional CEO Rex Calder, 2:30; Kokoro am_michael voice) | Blender 3D | `shorts/space3d/` | `shorts/space3d/rebuild.sh` |
| `out/ang-toll-ng-tsismis.mp4`: Ang Toll ng Tsismis ("what if" every rumour pays a ₱1 toll, twist: Aling Nena passes each one twice; mid-century cartoon, 2:07; engine from lemo-opuscar (MIT); voice: DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial) | canvas film | `shorts/tsismis/` | voice `build/gen.py` → `build/place.py` → `build/audio.py`; serve `web/` on :8771, `node build/render.cjs` (fonts: Google Fonts OFL, not in git) |
| `out/ang-five-minute-rule-brick3d.mp4`: Ang Five-Minute Rule ("what if" the five-second… five-minute rule were real, twist: Bantay the dog holds the timer remote; toy-brick 3D, generic style with no brand marks, 1:55; voice: DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial) | three.js film | `shorts/fiverule/` | voice `build/gen.py` → `build/place.py` → `build/audio_toy.py`; serve `web3d/` on :8773 (copy three.js 0.187 into `web3d/lib/`, fonts OFL not in git), `node build/render3d.cjs` |
| `out/balitang-24-oras-dec7.mp4`: Balitang 24 Oras (Dec 7, 2026; 6 stories with maps and news photos, 2:00; DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial; sources in /home/user/video-studio/news24/script.md) | canvas film | `video-studio/news24/` (not in git) | voice `build/gen.py` → `build/place.py` → `build/audio.py`, render `build/render.cjs` |
| `out/noche-buena-800.mp4`: Ang ₱800 na Noche Buena (money explainer: does the DTI-guide ₱800 feed a family of 5? 1:26; no brands; DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial; sources: Daily Tribune Dec 2, PNA/Manila Bulletin Dec 4, PNA Dec 2, Bombo Radyo Dec 7) | canvas film | `video-studio/noche/` (not in git) | voice `build/gen.py` → `build/place.py` → `build/audio.py`; serve `web/` on :8775, `node build/render.cjs` |
| `out/magtataho-kita.mp4`: Magkano ang Kita ng Magtataho? (Kakaibang Trabaho #1: a taho vendor's day in numbers, twist: his real capital is trust; 1:36; no brands; DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial; sources: Josiah Go Jun 2019, DOLE Region III, Philstar Sep 9 2026 / PTV Sep 26 2026) | canvas film | `video-studio/taho/` (not in git) | voice `build/gen.py` (two workers: `gen.py` + `gen.py rev`, OMP_NUM_THREADS=2) → `build/place.py` → `build/audio.py`; serve `web/` on :8776, `node build/render.cjs` |
| `out/searched-2026-en.mp4`: What the Philippines Searched in 2026 (English narration; Google Year in Search 2026 PH countdown, OPM songs beat, twist: aid and emergency loans in the news list; 1:19; no logos; DJ voice cloned locally with VoiceStudio/OmniVoice — weights CC-BY-NC, non-commercial; sources: GMA News and REVU Dec 10 2026, Newsweek/The Diplomat/Inquirer on Pax Silica) | canvas film | `video-studio/yis2026-en/` (Taglish twin in `video-studio/yis2026/`; not in git) | voice `build/gen.py` (two workers) → `build/place.py` → `build/audio.py`; serve `web/` on :8778, `node build/render.cjs` |
| `out/searched-2026-en-michael.mp4`: What the Philippines Searched in 2026 — re-voiced (same picture as `searched-2026-en.mp4`; narration by Kokoro-82M voice "am_michael", Apache 2.0, generated locally with kokoro-onnx; 1:18) | canvas film | `video-studio/yis2026-en-k/` (not in git) | voice: kokoro-onnx am_michael speed 1.15 → `build/place.py` (SPEED 1.0) → `build/audio.py`; serve `web/` on :8779, `node build/render.cjs` |
| `out/433-jackpot-en.mp4`: 433 Winners, One Jackpot (Pinoy Money Mysteries #1, English; Oct 1, 2022 Grand Lotto 6/55 draw 9-45-36-27-18-54, 433 winners split ₱236M; twist: patterns, not randomness; 1:20 at 1.5x; Mang Ben is a made-up character; no logos; narration by VibeVoice-Realtime-0.5B voice "Davis" (MIT), generated locally on CPU; v2: no added echo, gate on room tail, atempo speed-up; sources: Rappler Oct 2 2022, Interaksyon/Philstar Oct 3 2022, ABS-CBN Oct 3 2022, Inquirer Oct 4 2022) | canvas film | `video-studio/lotto433-en/` (Taglish twin in `video-studio/lotto433/`; not in git) | voice `build/vv_gen.py` (VibeVoice, 24 kHz) → `build/place.py` (SPEED 1.5, rubberband) → `build/audio.py`; serve `web/` on :8782, `node build/render.cjs` |
| `out/noche-buena-clock.mp4`: How Many Hours for One Noche Buena? (English; spaghetti, fruit cocktail, cheese and ham priced in minimum-wage work hours at ₱755/day: 8h 37m at the top of the DTI range vs 5h 29m for the cheapest; 0:58 at 1.5x; characters made up; generic items, no brands; narration by VibeVoice-Realtime-0.5B voice "Davis" (MIT), generated locally on CPU; sources: DOLE Wage Order NCR-28 (Sep 2026), DTI 2026 Noche Buena price guide as reported Dec 3–4 2026) | canvas film | `video-studio/nochebuena-clock/` (not in git) | voice `build/vv_gen.py` → `build/place.py` (SPEED 1.5, atempo) → `build/audio.py`; serve `web/` on :8783, `node build/render.cjs` |
