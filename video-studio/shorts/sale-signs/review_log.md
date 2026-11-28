# Review log: "Why SALE Signs Make You Poorer"

Engine note: the full Motion Video Studio package was not provided (only its top-level files), so the film was built with the Remotion setup in this project while following the SKILL.md rules (deterministic frame-based animation, hook < 2 s, novelty every 2–4 s, recurring object, one display font + accent, −14 LUFS / −1.5 dBTP, three review rounds).

## Round 1 (stills, one per scene)
1. 0:00 the stamp landed at 0.12 s, before the wallet was ever visible, so the hook didn't read. Moved the stamp to 0.45 s.
2. 0:30 the free-shipping sticker ran off the right edge. Resized and moved it.
3. 0:51 the final line's box was translucent and windows bled through. Made it opaque.
Also: the "LAST DAY" page crowded Mia's head; the deflating wallet was too small.

## Round 2 (fixed moments + hook before/after impact)
1. 0:00 wallet still small. Scaled it ×1.5 and retimed the tag landing.
2. 0:30 the sticker still overlapped the phone's bottom edge. Moved it above the phone.
3. 0:37 the "YOU SPENT" stamp sat on "YOU SAVED", so neither read. Moved it across the item lines.

## Round 3 (hook frames, seesaw sequence, 360 px phone test)
- Hook, seesaw motion and receipt all readable at 360 px wide. No blocking issues.

## Master QA
- 1080×1920, 30 fps, H.264 yuv420p, 61.2 s; every frame scanned for render glitches: 0 found.
- Loudness after encoding: −13.9 LUFS integrated, −1.5 dBFS peak.
- Post-render fix: the cart total showed ₱449 before shipping went free; now ₱548 → ₱449. Re-rendered and verified.

## Not verified
- Listening: I can't hear the audio. Voice clarity, music balance and SFX timing need a human listen.
- Aesthetic scores: not self-graded; judge against your reference.
