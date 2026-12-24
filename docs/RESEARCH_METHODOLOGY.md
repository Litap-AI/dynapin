# DynaPIN v0.3.2 Research Methodology

## Objective

Study how keypad layout policies affect synthetic PIN inference under explicitly parameterized observer capabilities. This is a simulation framework, not a validated attack or security evaluation.

## Keypad conditions

- A: fixed conventional keypad.
- B: randomized once at session start; mapping remains stable during the entry.
- C: randomized when accumulated simulated inter-digit time reaches a threshold.
- D: randomized after each accepted digit.

For C, the simulator checks the threshold before processing the current digit. A reshuffle resets observer mapping knowledge.

## Observer models

- **Mapping-aware:** receives the exact current keypad mapping and touched position. This is an ideal upper-bound observer.
- **Mapping-blind:** observes the touched position and assumes the conventional fixed keypad mapping. This is a fixed-layout reference observer, not a claim about what a real observer can see.
- **Partial-knowledge:** knows a configurable fraction of current keypad position-to-digit mappings. Unknown positions are guessed uniformly from the digits not already known. Knowledge is reset after a reshuffle.
- **Noisy-touch:** knows the current keypad mapping but identifies the touched position correctly only with a configurable probability. When incorrect, it selects uniformly from the other positions.
- **Adaptive:** sees the touched position and can read its displayed digit label with a configurable probability. Successful reads are cached for the current layout; cached knowledge is cleared after a reshuffle.

Default parameters are 0.5 known mapping fraction, 0.8 touch-position accuracy, and 0.5 label-reading accuracy. They are assumptions for sensitivity analysis, not measured human or camera performance.

## Metrics

1. Exact-PIN recovery rate.
2. Per-digit inference accuracy.
3. Mean simulated entry duration.
4. Wilson 95% confidence intervals for exact recovery and per-digit accuracy.
5. Theoretical uniform-guess baselines: 0.1 per digit and 0.1 raised to PIN length for exact recovery.

The pooled per-digit confidence interval treats digit observations as binomial and may understate uncertainty because digits within a trial can be dependent. Confidence intervals quantify Monte Carlo sampling uncertainty only, not uncertainty in model assumptions.

## Reproducibility

The CLI records the seed, trial count, PIN length, observer parameters, schema version, and results. The same configuration and seed reproduce the same output.

Run from the repository root:

```bash
cd research
python3.15 -m dynapin_research.cli --trials 10000 --seed 42 --output results/observer_v032.json
python3.15 -m unittest discover -s tests -v
```

Optional sensitivity parameters:

```bash
python3.15 -m dynapin_research.cli \
  --trials 10000 \
  --partial-knowledge-fraction 0.7 \
  --touch-accuracy 0.85 \
  --label-read-accuracy 0.6 \
  --output results/observer_sensitivity.json
```

## Validity cautions

- PIN digits are uniformly random and do not represent human PIN-choice distributions.
- The models do not include camera geometry, occlusion, screen glare, finger tracking, observer learning from external context, or measured human behaviour.
- Mapping-aware and mapping-blind are deliberately idealized endpoints.
- The adaptive model learns only from simulated successful label reads. It is not a computer-vision model.
- The simulator does not establish shoulder-surfing resistance or production security.
- Never use real PINs, credentials, or identifiable recordings.

## Next research steps

1. Run parameter sensitivity experiments and inspect whether rankings change.
2. Validate model assumptions against a consented synthetic-input study.
3. Add realistic usability and input-error models separately from observer inference.
4. Report negative results and model limitations alongside positive findings.
