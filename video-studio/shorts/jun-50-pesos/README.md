# "₱50 to ₱500,000": build notes

| Step | Command | Output |
|---|---|---|
| 1. Narration (Kokoro, offline, Taglish) | `npm run jun:voice` | `public/jun/vo_01..10.wav`, `build/narration.json` |
| 2. Timeline + music + SFX + mix | `npm run jun:audio` | `src/jun/timeline.json`, `public/jun/mix.wav` (-14 LUFS) |
| 3. Preview | `npm run dev`, then open **Jun50Pesos** | Remotion Studio |
| 4. Render | `npm run jun:render` (GPU), or `npm run jun:render:cpu` on machines without a GPU (one frame at a time: parallel CPU rendering produced tiled, glitched frames) | `out/jun-50-pesos.mp4` |

- **Change the words:** edit `SCENES` in `build/narration.py`. English words go in `[brackets]`. Everything else is read with Tagalog (Indonesian) pronunciation. Re-run steps 1 and 2; scene timing follows the new audio automatically.
- **Use your own voiceover (for example ElevenLabs):** replace `public/jun/vo_XX.wav` per scene (same split as `SCENES`), then run step 2 only. Caption word timing is estimated from the text, so check it in Studio.
- **Voice choice:** `VOICE=am_michael SPEED=1.1 npm run jun:voice`
- **Visuals:** `src/jun/three/World.tsx` (one component per scene), character in `three/Jun.tsx`, on-screen text in `ui/Overlays.tsx`.
- **Before publishing:** confirm 1553 (NCMH crisis line) is still free and 24/7.
