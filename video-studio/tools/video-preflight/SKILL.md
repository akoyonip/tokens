---
name: video-preflight
description: "Pre-post checklist for Ctrl Alt Delight Reels and other finished videos: technical checks (format, loudness, black/frozen frames, dead air) by script, then a visual and story pass against the tells that make a video read as AI-made. Use before posting or delivering any rendered MP4, or when the user asks to check, audit or 'preflight' a video."
argument-hint: "<video.mp4> [--wide]"
---

# Video Preflight

Run this on every finished MP4 **before** it is sent as final or posted. It has two halves:
the script measures what a machine can measure; you look at the frames and judge the rest.
Modelled on Hallmark's tiers: **Floor** never ships, **Reflex** is a default to break unless
there is a reason (say the reason), **Finish** is craft that never blocks.

## 1. Run the script

```bash
python3 ~/.claude/skills/video-preflight/check.py <video.mp4>          # 9:16 Reel (default)
python3 ~/.claude/skills/video-preflight/check.py <video.mp4> --wide   # 16:9
```

Any FAIL is a Floor failure: fix and re-run. Then open `preflight/contact.jpg` and
`preflight/frame0.jpg` and do the visual pass below.

## 2. Floor — never ships

| # | Check | How |
|---|---|---|
| F1 | Format is right: 1080x1920 (Reel) or 1920x1080, h264 yuv420p, ≥24 fps | script |
| F2 | True peak ≤ -1 dBTP, audio stream present | script |
| F3 | Captions match the narration word for word (no misspelt Tagalog, no wrong name) | read the .srt / cues against the script; Whisper score ≥ 0.85 per line |
| F4 | Captions and key subjects sit inside the Reels safe zone: nothing important in the top 250 px or bottom 420 px (FB/IG UI covers them) | contact sheet |
| F5 | No invented facts presented as real; hypotheticals are labelled ("From here, it gets hypothetical") | script vs research notes |
| F6 | No real person, brand, logo or trademark used as a character (fictional stand-ins only); third-party assets credited per their license | cast list, CREDITS |
| F7 | Voice and music licences allow the use (note CC-BY-NC voices, e.g. OmniVoice, on a monetised page) | build notes |
| F8 | Picture never drifts from narration: each shot's action lands within ±0.15 s of its word | scrub 3 random cues |
| F9 | Nothing the user said not to post (e.g. the buwis preview) and no post without their explicit go | conversation |

## 3. Reflex — the AI tells (break them unless you have a reason)

**Picture**
- R1 **Frame 1 is a real image**, not black, a fade-in or a logo. The feed thumbnail is frame 1. (script: first frame)
- R2 **The hook moves in the first second**: something changes on screen before 1.0 s.
- R3 **No glossy default look**: no purple-to-blue gradient sky, no rim-lit plastic skin, no lens flare, no "cinematic" teal-and-orange on everything. One chosen style per film, held throughout.
- R4 **Characters are ours**: consistent model sheet across shots (same face, colours, outfit); no warping hands, no extra fingers, no morphing faces between frames in generated clips.
- R5 **Physics read true**: things have weight (anticipation, follow-through, a settle); rain/smoke/hair don't loop visibly; objects don't pass through each other.
- R6 **Every shot earns its time**: no shot holds > 4 s without a change unless it is a deliberate beat; no two consecutive shots with the same framing. (script: frozen picture)
- R7 **Text on screen is designed, not defaulted**: no Inter-for-everything, no single coloured word in a headline, no tracked-caps label above every title (unless the period style calls for it, e.g. 1950s), no emoji in titles.
- R8 **Generated video (Gemini/Seedance/etc.)**: check the last 2 s hardest (models drift late); count lens drops, limbs, text; regenerate rather than ship a glitch.

**Sound**
- R9 **Loudness -14 LUFS ±1.5** for Reels/Shorts. (script)
- R10 **No dead air** > 1.2 s mid-film unless it is a written silence (a twist beat). (script)
- R11 **Every visible hit has a sound** (stamp, pop, kling, door) and no sound has no picture.
- R12 **The voice sounds like a person**: no robotic prosody, no clipped first syllable, no reading of stage directions or emojis; breaths/pauses at commas. Re-take weak lines.
- R13 **Music ducks under the voice** and has an ending (not a fade on a loop).

**Story**
- R14 **One idea, said in the first 3 s** (the "what if"), paid off at the end; twist set up earlier, not invented at the end.
- R15 **Local and specific beats generic**: a named barangay, a real habit (asin/suka, TODA, "nasa biyahe na ako"), not "people everywhere".
- R16 **Ends on a beat, not a fade**: last line lands, then ≤ 2 s of end card.

## 4. Finish — craft, never blocks

- C1 Paper/grain/texture consistent across shots; no clean digital frame next to a textured one.
- C2 Caption chunks 1–3 words, break at commas/sentence ends, never orphan a single short word at the end of a line.
- C3 Colour: each scene one ground colour; subject never on its own colour.
- C4 Transitions belong to the style (iris for 1950s, cut for documentary, wipe for comic); max one kind per film.
- C5 File < 95 MB (pushes to GitHub), `+faststart`, sensible filename.
- C6 Caption, hashtags and AI-generated label ready; caption first line works before "… more".

## 5. Report

Give the user a short table: Floor (all must pass), the Reflex items that failed with the
timecode and the fix, and anything you chose to keep on purpose and why. Then fix, re-run the
script, and only then call the video final.
