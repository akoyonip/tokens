# Aling Bansa ang Mananalo? — review log

Format study (reference: viral "Which Country Will Win?" ring simulation, 1080x1920, 80 s):
rotating gap in a neon ring, flag balls drain out, counter, "X is OUT!" toast, Final 10 (ring turns red),
Final 2 VS card, champion card with rays + confetti. Our build is an original implementation:
own deterministic physics (shorts/countries/build/sim.py, seed 11), own Tagalog copy, palette, score and sfx,
Ctrl Alt Delight branding. Flags: flag-icons 7.2.3 (MIT). The survivor of the physics run is labelled Pilipinas.

## Round 1 (frames 15, 600, 1300, 2165, 2235, 2380)
1. Header "ANG MANANALO?" 116px touches both frame edges -> 100px (and line 1 84px).
2. Final elimination toast hidden once phase = 2 -> show toast when 1 is left.
3. VS card should only appear while 2 remain.

## Round 2 (frames 0, 200, 1100, 1900, 2158, 2180, 2200, 2300)
1. 2180: fading header crosses the "PILIPINAS" title (muddy double text) -> header/toast fade in 8 frames.
2. 2180: fading "Gambia, LAGLAG!" sits under "KAMPEON" -> same fix.
3. Start frame shows the hex spawn grid; accepted (reads as the "drop" hook, gap already spilling at the bottom-right).

## Round 3 (frames 2176, 2184, 2192)
Transition clean: header gone before the winner titles pop. Scores: hook 8, legibility 9, motion 8, variety 8,
composition 8, brand 8, sync 8 (pops are triggered by the exact elimination frames).

Audio: original 100 bpm score (pad + e-piano arps, drums intensify at Final 10, heartbeat at Final 2, fanfare+crowd at win),
soft "tock" per wall bounce, pentatonic pop per elimination, booms at Final 10 / Final 2. loudnorm -14 LUFS.
