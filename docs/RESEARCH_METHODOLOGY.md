# DynaPIN v0.3 Research Methodology

## Objective

Establish a reproducible computational baseline for studying whether keypad layout randomization changes PIN inference under explicitly stated observation capabilities.

## Research conditions

- A: fixed conventional keypad
- B: randomized once per session
- C: randomized after a simulated elapsed-time threshold
- D: randomized after each accepted digit

## Observer models in the initial simulator

- **Movement-only:** receives touch positions but not the current shuffled digit mapping. For condition A, the conventional layout is assumed known.
- **Screen-only:** sees keypad labels but not the selected touch position. The initial baseline therefore guesses uniformly among ten digits.
- **Screen-and-hand:** sees both the live layout and touch position, and can map each touch to its displayed digit.

These are idealized information-access models. They are not trained models, measured human performance, or computer-vision systems.

## Primary metrics

1. Exact-PIN recovery rate: proportion of trials in which every digit is inferred correctly.
2. Per-digit inference accuracy: total correctly inferred digits divided by total digits.
3. Mean entry duration: average simulated time from first to final digit event, represented here by the sum of generated inter-digit gaps.
4. Wilson 95% confidence intervals for exact recovery and per-digit accuracy.
5. Theoretical uniform-guess baselines: 0.1 per digit and 0.1 raised to the PIN length for exact PIN recovery.

Confidence intervals describe sampling uncertainty within this simulator. They do not account for model misspecification, unrealistic observer assumptions, or real-world variability. Per-digit intervals treat digit observations as pooled binomial observations and should be interpreted cautiously because digits within a trial may not be independent.

## Reproducibility

Every experiment accepts an explicit seed. The JSON output records the seed, trial count, PIN length, schema version, chance baselines, confidence intervals, and interpretation warning. Re-run the same configuration and seed to reproduce the same metrics.

## Validity cautions

- The current simulator uses uniform random PIN digits, not a model of human PIN choice.
- It does not model camera perspective, occlusion, finger tracking errors, reflections, screen refresh, observer learning, or correlated inference.
- The current movement-only and screen-only observers are deliberately simplified.
- Simulated results must not be presented as proof of shoulder-surfing resistance.
- No real PINs, credentials, or identifiable recordings may be used.
- A zero observed exact-recovery rate is not evidence of zero risk. Compare it with its confidence interval and the theoretical chance baseline.

## Next validation steps

1. Verify simulator mechanics and test coverage.
2. Add and inspect confidence intervals and chance baselines.
3. Define and validate more realistic observation models.
4. Conduct a consented human-participant study using synthetic PINs only.
5. Report limitations and negative results alongside positive results.
