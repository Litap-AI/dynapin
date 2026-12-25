---
license: apache-2.0
author: Rohit Manikrao Patil
task_categories:
  - tabular-regression
  - tabular-classification
language:
  - en
tags:
  - synthetic-data
  - authentication
  - keypad
  - observer-model
  - security-research
  - monte-carlo
pretty_name: DynaPIN Synthetic Observer Research Baseline
size_categories:
  - n<1K
configs:
  - config_name: default
    data_files:
      - split: train
        path: baseline.csv
---

# DynaPIN Synthetic Observer Research Baseline

Version **0.4.0**. This dataset contains a reproducible, synthetic Monte Carlo baseline for exploring how numeric keypad layout policies interact with simplified observer assumptions.

> **Critical interpretation warning:** These are parameterized toy observer-model outputs for research pipeline validation only. They are not empirical security evidence, do not measure real-world PIN recovery risk, and must not be presented as proof that randomized keypads are secure.

## Dataset contents

- `baseline.json`: canonical experiment output, schema version 1.1.
- `baseline.csv`: flattened table with one row per condition-observer pair.
- `schema.json`: field definitions and interpretation notes.

## Experiment configuration

| Property | Value |
|---|---:|
| Experiment | `dynapin_adaptive_observer_synthetic` |
| Version | 0.4.0 |
| Conditions | 4 |
| Observer models | 5 |
| Result cells | 20 |
| Trials per cell | 10,000 |
| Total simulated trials | 200,000 |
| PIN length | 4 digits |
| Random seed | 42 |
| Synthetic only | `true` |

Observer parameters:
- Partial-knowledge fraction: 0.5
- Touch accuracy: 0.8
- Label-read accuracy: 0.5

## Conditions

- `A_fixed`: conventional fixed keypad mapping.
- `B_session_randomized`: one shuffled mapping per session.
- `C_interval_randomized`: mapping reshuffled at a simulated interval.
- `D_per_digit_randomized`: mapping reshuffled after each accepted digit.

## Observer models

- `mapping_aware`: knows the current mapping and observed touch position.
- `mapping_blind`: observes position but assumes conventional mapping.
- `partial_knowledge`: knows a configurable fraction of the current mapping.
- `noisy_touch`: has imperfect touch-position observations.
- `adaptive`: probabilistically reads labels and caches successful reads until reshuffle.

These are deliberately simplified, parameterized observer abstractions. They are not trained models, human-subject measurements, or computer-vision systems.

## Metrics

The CSV uses reader-friendly column titles. Rates and accuracy values are proportions from 0 to 1 (for example, 0.25 means 25%).

| CSV column | Meaning |
|---|---|
| Keypad Layout | Which keypad layout policy was tested. |
| Observer Model | The simulated observer assumption used in the trial. |
| Number of Trials | Number of simulated PIN entries in this result cell. |
| Full PIN Recovery Rate | Fraction of trials where all four digits were inferred correctly. |
| Full PIN Recovery 95% CI Lower / Upper | Lower and upper Wilson 95% confidence bounds for the full-PIN recovery rate. |
| Random-Guess Full PIN Rate | Baseline probability of guessing a uniformly random four-digit PIN. |
| Per-Digit Accuracy | Fraction of individual digits inferred correctly. |
| Per-Digit Accuracy 95% CI Lower / Upper | Lower and upper Wilson 95% confidence bounds for per-digit accuracy. |
| Random-Guess Digit Accuracy | Baseline probability of guessing one uniformly random decimal digit. |
| Average Entry Time (ms) | Simulated average time to enter a PIN, in milliseconds.

The confidence intervals quantify Monte Carlo sampling uncertainty under the simulator. They do not account for model misspecification or establish external validity. Digit-level observations may be dependent.

## Reproducibility

Source code: [Litap-AI/dynapin](https://github.com/Litap-AI/dynapin)

The experiment can be regenerated from the source repository using Python:

```bash
cd research
python -m unittest discover -s tests -v
python -m dynapin_research.cli --trials 10000 --seed 42 --output results/baseline.json
```

The canonical JSON file in this dataset is the published dashboard baseline. Minor floating-point representation differences may occur across runtime environments.

## Limitations and appropriate use

This dataset uses uniformly sampled synthetic PIN strings and simulated observer models. It contains no human participants, real camera recordings, measured finger trajectories, camera geometry, occlusion, glare, or observed attacker performance. It does not model all ways a person or camera could observe a live keypad mapping. In particular, observing the screen may reveal the current mapping.

Use this release to inspect and reproduce the simulator's outputs, test analysis pipelines, and develop hypotheses for future empirical work. Do not use it to make production-security claims or to infer real-world attack success probabilities.

## License

Apache License 2.0. See the source repository's [LICENSE](https://github.com/Litap-AI/dynapin/blob/main/LICENSE).

## Author, credit, and citation

**Creator and dataset author:** Rohit Manikrao Patil

If you use this dataset, please credit the creator and cite the dataset repository. After a Hugging Face DOI has been registered, use the DOI displayed in the dataset page header for formal academic citations. The DOI identifies a specific dataset revision; cite the version you actually used.

Suggested citation format:

> Patil, R. M. (2026). *DynaPIN Synthetic Observer Research Baseline* (Version 0.4.0) [Data set]. Hugging Face. [Use the version-specific DOI displayed on this dataset page.]

BibTeX template (replace the DOI placeholder with the DOI shown by Hugging Face after registration):

```bibtex
@dataset{patil_dynapin_synthetic_observer_2026,
  author    = {Patil, Rohit Manikrao},
  title     = {DynaPIN Synthetic Observer Research Baseline},
  year      = {2026},
  version   = {0.4.0},
  publisher = {Hugging Face},
  url       = {https://huggingface.co/datasets/Litap007/dynapin-research-data},
  doi       = {ADD_VERSION_SPECIFIC_HUGGING_FACE_DOI}
}
```

Please also credit and cite the software source when using or extending the experiment engine:

> Patil, R. M. (2026). *DynaPIN: Dynamic Positional Authentication System* (Version 0.4.0) [Computer software]. https://github.com/Litap-AI/dynapin

The dataset and software are related but distinct research outputs. Cite both when your work uses both the published data and the simulator implementation.
