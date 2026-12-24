# DynaPIN Research Engine

The DynaPIN research engine is a separate, synthetic-only Python package. It evaluates four keypad conditions against five explicitly parameterized observer models. It does not handle real credentials and does not claim to reproduce human attackers.

## Keypad conditions

- A: fixed conventional keypad.
- B: randomized once per session.
- C: randomized at a simulated elapsed-time threshold.
- D: randomized after each accepted digit.

## Observer models

- **mapping_aware:** exact knowledge of the current mapping and touch position.
- **mapping_blind:** touch position only, interpreted using the conventional fixed layout.
- **partial_knowledge:** knows a configurable fraction of the current position-to-digit mapping.
- **noisy_touch:** knows the mapping but has configurable touch-position observation accuracy.
- **adaptive:** can read a touched key label with configurable probability and cache successfully read mappings until the layout changes.

Default parameters are 0.5 partial mapping knowledge, 0.8 touch accuracy, and 0.5 label-reading accuracy. These are simulation assumptions, not measured capabilities.

## Requirements

- Python 3.11 or newer
- No third-party dependencies

## Run

From the repository root:

```bash
cd research
python3.15 -m dynapin_research.cli --trials 10000 --seed 42 --output results/observer_v032.json
python3.15 -m unittest discover -s tests -v
```

Optional observer sensitivity parameters:

```bash
python3.15 -m dynapin_research.cli \
  --trials 10000 \
  --partial-knowledge-fraction 0.7 \
  --touch-accuracy 0.85 \
  --label-read-accuracy 0.6 \
  --output results/observer_sensitivity.json
```

The output directory is created automatically.

## Interpretation and limitations

These are transparent toy observer models, not computer-vision systems or empirical shoulder-surfing measurements. Mapping-aware and mapping-blind models are idealized endpoints. Partial knowledge, noisy touch observations, and adaptive label reading are parameterized assumptions that require validation. Confidence intervals quantify simulation sampling uncertainty, not real-world uncertainty.

Never use real PINs, account credentials, or identifiable recordings in this package.
