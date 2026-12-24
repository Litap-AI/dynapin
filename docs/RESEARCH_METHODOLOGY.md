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

## Reproducibility

Every experiment accepts an explicit seed. The JSON output records the seed, trial count, PIN length, schema version, and interpretation warning. Re-run the same configuration and seed to reproduce the same metrics.

## Validity cautions

- The current simulator uses uniform random PIN digits, not a model of human PIN choice.
- It does not model camera perspective, occlusion, finger tracking errors, reflections, screen refresh, observer learning, or correlated inference.
- The current movement-only and screen-only observers are deliberately simplified.
- Simulated results must not be presented as proof of shoulder-surfing resistance.
- No real PINs, credentials, or identifiable recordings may be used.

## Next validation steps

1. Verify simulator mechanics and test coverage.
2. Add confidence intervals and baseline statistical comparisons.
3. Define and validate more realistic observation models.
4. Conduct a consented human-participant study using synthetic PINs only.
5. Report limitations and negative results alongside positive results.
