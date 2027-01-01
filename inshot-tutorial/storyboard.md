# Storyboard: "How I made this in InShot"

1080x1920, 30 fps. Dark background, white bold text, red accent. Chapter number, title and a 17-part progress bar on top.
All text stays between 10% and 80% of the height (y 192-1536). Max 14 words on screen. Every caption stays up at least 0.5 s per word.

Pattern for every effect: **real clip (full speed, with audio) -> same clip at 25% -> animated build -> result (full speed, with audio)**.

## Timings checked against edit.mp4 (30 fps, frame by frame)

| Note | In the video | Used |
|---|---|---|
| Fade to black ~8.5 | darkens from ~8.3, black by ~8.85, match clip up by ~9.35 | 8.5 as the middle of the fade |
| Banner up ~10.3 | starts moving ~9.7, gone ~10.8 | "from 9.7 seconds" |
| Red tint + swirl 10.5-11.2 | tint from ~10.5, swirl from ~10.85, darkest 11.07-11.17, unwinds by 11.5 | as noted |
| Cuts 11.2, 11.9, 12.5, 12.9, 13.2, 14.0, 14.7, 15.3, 16.0 | 11.2, 11.87, 12.5, 12.87, 13.2, 13.97, 14.7, 15.3, 15.97 | exact frames |
| White flashes 15.7, 16.4 | 15.67-15.70, 16.37-16.40 (also 12.13) | 2 frames |
| Negative 11.7, 14.4 | 11.67-11.70 (2 frames), 14.40-14.47 (3 frames), colourless | 2-3 frames |
| Zoom 130% to 100% | true for PSG and the B&W shots; colour Barca and gym zoom the other way | both shown |
| Repeat 16.8 | swirl bottoms out 16.70, tackle back from 16.73 | 16.7 |
| White flash 22.3 | 22.30, black by 22.73 | 22.3 |
| End screen after ~24.5 | starts at 24.60 | nothing used after 24.5 |

Stills: tackle 11.60, PSG 17.63 (same photo, sharper), Barca 13.77, mask 14.50, Brazil 20.50, gym 16.30. Cropped above the username so rebuilds are clean.

## Chapters

1. **The edit** - 10.5-16.7 and 18.43-22.23 with audio, "How I made this in InShot".
2. **What you need** - cards: 2 clips, about 6 photos, 1 song.
3. **Setup** - new video, pick media, 3:4 canvas. Disclaimer in the first editor scene.
4. **Song and beats** - add song, scrub to the drop, tap nine markers, play it back.
5. **Slow intro** - speed curve pulled down, fade out, fade in match clip.
6. **POV banner** - text + white bar, two keyframes down, two keyframes up.
7. **The drop** - red tint slider, swirl slider, both peaking on 11.2.
8. **Cut on beat** - photos land on nine markers, trim to the marker, playback.
9. **Zoom** - keyframe 130%, keyframe 100% 0.2 s later, loop, reversed version.
10. **B&W flip** - split, flip, saturation to 0.
11. **Ghost** - duplicate as PIP, scale up, 40% opacity, fade out.
12. **Flashes** - white layer trimmed to 2 frames, inverted colours for 2-3 frames.
13. **Blur and spin** - short blur transition, mirror tiles spinning.
14. **Repeat and end** - duplicate sequence at 16.7, white flash 22.3, fade.
15. **Name and export** - small text layer, 1080p 30 fps.
16. **Common mistakes** - off-beat cuts, long transitions, too many effects.
17. **Final replay** - 0-24.5 in full, "Follow for more" over the black ending.

The brief's chapter lengths add up to 6:40, so chapters are tightened to land between 5 and 6 minutes.
