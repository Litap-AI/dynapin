# DynaPIN Research Engine

The v0.3 research engine is a separate, synthetic-only Python package. It evaluates explicitly simplified observer models against four keypad conditions. It does not handle real credentials and does not claim to reproduce human attackers.

## Scope of the first baseline

- Generate synthetic PINs and keypad layouts.
- Simulate four conditions: fixed, once-per-session shuffle, interval-based shuffle, and shuffle-after-each-digit.
- Simulate three observation models: movement-only, screen-only, and screen-and-hand.
- Report exact-PIN recovery, per-digit inference accuracy, and mean entry duration.
- Produce deterministic JSON results from a fixed seed.

## Requirements

- Python 3.11 or newer
- No third-party dependencies

## Run

From the repository root:

```bash
cd research
python -m dynapin_research.cli --trials 1000 --seed 42 --output results/baseline.json
python -m unittest discover -s tests -v
```

The output directory is created automatically.

## Interpretation and limitations

These are deliberately transparent toy observer models, not computer-vision models or empirical shoulder-surfing measurements. In this baseline:

- A movement-only observer receives touch positions but not the live digit labels. The fixed condition assumes the conventional layout is known; dynamic conditions assume the shuffled mapping is unknown.
- A screen-only observer sees the keypad but not the selected touch position, so the baseline guess is uniform over ten digits.
- A screen-and-hand observer receives both the layout and touch position and therefore maps the selected digit directly.

These assumptions make the baseline useful for checking experiment plumbing and establishing theoretical reference cases. They do not establish real-world security. Human studies and validated observation models are required before making security claims.

Never use real PINs, account credentials, or identifiable recordings in this package.
