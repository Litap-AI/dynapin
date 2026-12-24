# DynaPIN Research Experiment Plan

## Research question
Does randomized positional keypad presentation reduce PIN inference from observed finger trajectories, and what usability cost does it introduce?

## Experimental conditions
| Group | Keypad condition |
|---|---|
| A | Fixed conventional keypad |
| B | Randomized once per session |
| C | Randomized at random intervals |
| D | Randomized after each accepted digit |

## Observation conditions
1. Movement-only: observer cannot see keypad labels or mapping.
2. Screen-and-hand: observer sees both keypad and hand.
3. Screen-only: observer sees display but not hand.

## Metrics
- Exact PIN recovery rate
- Per-digit inference accuracy
- Authentication completion time
- Input error rate
- Number of observation attempts
- Participant-reported usability and workload

## Protocol safeguards
- Use synthetic PINs only.
- Obtain informed consent for all recordings.
- Do not use real account credentials.
- Minimize collected video and define deletion timelines.
- Separate participant identity from experimental records.
- Pre-register hypotheses and analysis where appropriate.

## Hypothesis
Randomized layouts may reduce movement-only inference when the observer lacks the live digit-to-position mapping. Benefit may be substantially smaller or absent when both display and hand are visible. Test this directly.

## Analysis
Report confidence intervals, sample sizes, missing data, and per-condition results. Avoid claiming security improvement based only on a small demonstration or anecdotal observation.