# Recording audit

Times are seconds in the source and in the film (they are identical: the voice is never retimed; only the picture after the last word eases to a hold).
Level and pitch are measured on the restored voice.

| Line | Start | End | Words/s | Level dB | Median pitch Hz | Pause after |
|---|---|---|---|---|---|---|
| Hello everyone. | 0.78 | 2.08 | 1.5 | -17.8 | 227 | 0.66 |
| We made it. | 2.74 | 3.58 | 3.6 | -13.8 | 241 | 0.65 |
| Not by luck, | 4.23 | 5.23 | 3.0 | -15.4 | 209 | 0.62 |
| not by strength, | 5.85 | 6.89 | 2.9 | -15.7 | 192 | 0.70 |
| but by grace that carried us | 7.59 | 9.61 | 3.0 | -16.5 | 213 | -0.06 |
| through every tear, | 9.55 | 10.83 | 2.3 | -18.2 | 294 | 0.75 |
| every prayer, | 11.58 | 12.38 | 2.5 | -15.1 | 356 | 0.57 |
| and every night we thought it was over. | 12.95 | 15.18 | 3.6 | -15.9 | 227 | 0.99 |
| 2026 cut us. | 16.17 | 17.50 | 3.8 | -17.0 | 257 | 0.90 |
| It broke us a little. | 18.40 | 19.64 | 4.0 | -16.0 | 236 | 0.80 |
| It still buries us. | 20.44 | 21.46 | 3.9 | -17.4 | 230 | 0.80 |
| But look at us now. | 22.26 | 23.40 | 4.4 | -15.5 | 231 | 0.83 |
| We are still standing, | 24.23 | 25.45 | 3.3 | -15.8 | 231 | 0.68 |
| still breathing, | 26.13 | 27.01 | 2.3 | -16.0 | 282 | 0.69 |
| still believing. | 27.70 | 28.57 | 2.3 | -15.2 | 217 | 0.77 |
| This year, I don’t just wish you money. | 29.34 | 31.45 | 3.8 | -15.5 | 236 | 0.67 |
| I wish you peace of mind, | 32.12 | 33.90 | 3.4 | -16.3 | 211 | 0.74 |
| joy in your heart, | 34.64 | 35.86 | 3.3 | -16.3 | 246 | 0.48 |
| and doors open without struggle. | 36.34 | 38.83 | 2.0 | -15.8 | 213 | 0.72 |
| I’m very grateful. | 39.55 | 40.74 | 2.5 | -14.5 | 298 | 0.64 |
| Happy New Year to everyone. | 41.38 | 43.19 | 2.8 | -16.2 | 215 | 0.45 |
| 2027, we are coming with faith. | 43.64 | 46.04 | 3.3 | -16.4 | 221 | end |

Per-word start and end times: `words_final.json`.

## Two uncertain words, chosen from acoustic measurements: please confirm

- **"2026 cut us"** (17.10 s). Recognisers disagreed on the raw audio (taught / caught / cut). The word opens with a /k/ burst, and on the restored audio two of three models read "cut".
- **"It still buries us"** (20.84 s). Alternatives offered were "buried", "built" and "builds". "Buries" scored highest among about 11,000 candidate words.

## Removed

The CapCut end card after 47.1 s (no speech).
