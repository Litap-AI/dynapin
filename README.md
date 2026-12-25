
# DynaPIN

**Dynamic Positional Authentication System**  
Version `0.4.0` · Research application · Apache-2.0

DynaPIN investigates a potential defence against **PIN inference from observed hand and finger movements**, including video-based observation and AI-assisted analysis. When someone enters a PIN on a keypad, an observer may try to infer the digits from finger trajectories and the locations being touched. DynaPIN explores whether dynamically rearranging the numeric keypad can make that position-to-digit mapping harder to infer across repeated observations.

The central idea is to change the keypad layout between sessions, at intervals, or after individual digits, so that a finger position does not always correspond to the same number. **DynaPIN is a research approach, not a proven solution that stops AI or video-based PIN guessing.** The current release evaluates simplified synthetic observer models only; it has not been validated against real video, computer-vision systems, or human observers.

The project contains a React/Vite interactive demonstration and a Python synthetic experiment engine. The Hugging Face Space is a fully static, read-only presentation of a versioned experiment dataset. No hosted API or paid backend is required.

> **Safety notice:** This is a research prototype, not production authentication software. Never enter a real PIN. The keypad callback does not authenticate users. Do not use this project to protect accounts, payments, devices, or sensitive information.

## Keypad demonstration

The animation below illustrates how the keypad digits can be rearranged between layouts. It is an illustrative visual, not a recording of a real authentication event or evidence of security effectiveness.

![DynaPIN keypad layout demonstration](docs/assets/dynapin-keypad-demo.gif)

## Application

- **Overview:** research question and experimental design.
- **Keypad:** interactive randomized keypad reference implementation.
- **Experiments:** inspect the published 4-condition × 5-observer baseline, exact recovery and per-digit accuracy with Wilson 95% intervals, and export the dataset as JSON.

The static application does not execute the Python simulator in the browser. Results are generated offline by the Python research CLI and committed as a versioned JSON dataset at `public/data/baseline.json`.

## Research design

### Keypad conditions

| ID | Condition | Layout policy |
|---|---|---|
| A | Fixed | Conventional fixed layout |
| B | Session randomized | One shuffled layout per session |
| C | Interval randomized | Reshuffle after a simulated elapsed-time threshold |
| D | Per-digit randomized | Reshuffle after each accepted digit |

### Observer models

| Observer | Model assumption |
|---|---|
| Mapping aware | Knows the current mapping and touched position |
| Mapping blind | Observes position but assumes conventional keypad mapping |
| Partial knowledge | Knows a configurable fraction of the current mapping |
| Noisy touch | Knows mapping but has imperfect touch-position observation |
| Adaptive | Reads touched key labels probabilistically and caches successful reads until reshuffle |

Observer parameters are explicit assumptions, not measured human or camera capabilities. Confidence intervals quantify Monte Carlo sampling uncertainty only.

## Reproduce the baseline locally

Requirements: Node.js 22, npm, Python 3.11 or newer.

Frontend:

```bash
npm ci
npm test
npm run build
npm run dev
```

Research engine:

```bash
cd research
python -m unittest discover -s tests -v
python -m dynapin_research.cli --trials 10000 --seed 42 --output results/baseline.json
```

To publish a refreshed dataset, copy the generated JSON to `public/data/baseline.json`, review the configuration and provenance, then commit the updated file. The dashboard reads this committed dataset; it does not claim to run a live experiment.

## Deploy to Hugging Face Spaces

1. Create a new Space named `DynaPIN` under the `Litap007` account.
2. Select **Static** as the SDK and choose the desired visibility.
3. Add the Hugging Face Space as a Git remote in your local clone:

The frontend is built locally and the prebuilt `dist/` directory is uploaded to the Static Space. It needs no secrets, runtime variables, external API, or backend service. Never paste an access token into chat, source code, GitHub, or the repository.

## Scientific limitations

- PINs are uniformly sampled synthetic strings, not human-selected PIN distributions.
- Observer models are abstractions, not computer-vision or human-subject models.
- No empirical recordings, participant study, camera geometry, occlusion, glare, or measured behavioural data are included.
- Screen-and-hand observation can reveal the live mapping and may eliminate the proposed benefit.
- A simulated reduction in inference under an observer assumption is not evidence of real-world security.
- Digit-level Wilson intervals treat digit observations as binomial; observations within a session may be dependent.
- Usability, accessibility, and input-error trade-offs require separate empirical evaluation.

## Security and privacy

The application does not transmit or persist entered keypad values. The keypad is a local demonstration with a no-op callback. Do not enter real credentials or upload recordings. See [Security](docs/SECURITY.md) and [Threat Model](docs/THREAT_MODEL.md).

## Project structure

```text
src/                 React + TypeScript application and keypad
public/data/         Versioned, precomputed synthetic experiment results
research/            Python synthetic experiment engine and tests
docs/                Architecture, security, threat model, methodology
.github/workflows/   Continuous integration
```

## Development status

- [x] Randomized keypad component and secure browser randomness
- [x] Session lifecycle and in-memory PIN clearing
- [x] Four experimental conditions
- [x] Five parameterized synthetic observer models
- [x] Reproducible CLI and confidence intervals
- [x] Static React research dashboard with committed baseline data
- [x] Hugging Face Static Space configuration
- [x] Automated frontend and research CI

## Author and credits

**Creator and primary author:** Rohit Manikrao Patil

DynaPIN is an independent research prototype developed and maintained in the [Litap-AI GitHub organization](https://github.com/Litap-AI). No additional contributors or institutional affiliations are claimed in this release.

## How to cite

If you use or discuss the software, please cite the version you used:

> Patil, R. M. (2026). *DynaPIN: Dynamic Positional Authentication System* (Version 0.4.0) [Computer software]. https://github.com/Litap-AI/dynapin

> A DOI 10.57967/hf/12799.

For the experiment results, cite the dataset separately: [DynaPIN Synthetic Observer Research Baseline](https://huggingface.co/datasets/Litap007/dynapin-research-data).

## License

Apache License 2.0. See [LICENSE](LICENSE).
