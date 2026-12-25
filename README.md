---
title: DynaPIN Research Lab
emoji: 🔐
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# DynaPIN

**Dynamic Positional Authentication System**  
Version `0.3.2` · Research application · Apache-2.0

DynaPIN explores whether randomized numeric keypad layouts change synthetic PIN-inference outcomes under different observer assumptions. It combines a static React frontend on Hugging Face Spaces with a separately hosted Python experiment API.

> **Safety notice:** This is a research prototype, not production authentication software. Never enter a real PIN. The keypad callback does not authenticate users. Do not use this project to protect accounts, payments, devices, or sensitive information.

## Application

- **Overview:** research question and experimental design.
- **Keypad:** interactive randomized keypad reference implementation.
- **Experiments:** run the 4-condition × 5-observer grid, inspect exact recovery and per-digit accuracy with Wilson 95% intervals, and export results as JSON.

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
| Mapping blind | Observes position but assumes conventional layout |
| Partial knowledge | Knows a configurable fraction of the current mapping |
| Noisy touch | Knows mapping but has imperfect touch-position observation |
| Adaptive | Reads touched key labels probabilistically and caches successful reads until reshuffle |

Observer parameters are explicit assumptions, not measured human or camera capabilities. Confidence intervals quantify Monte Carlo sampling uncertainty only.

## Run locally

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
python3.15 -m dynapin_research.cli --trials 10000 --seed 42 --output results/observer_v032.json
python3.15 -m unittest discover -s tests -v
```

Optional sensitivity run:

```bash
python3.15 -m dynapin_research.cli \
  --trials 10000 --seed 42 \
  --partial-knowledge-fraction 0.7 \
  --touch-accuracy 0.85 \
  --label-read-accuracy 0.6 \
  --output results/observer_sensitivity.json
```

## Run with Docker

```bash
docker build -t dynapin .
docker run --rm -p 7860:7860 dynapin
```

Open http://localhost:7860. The API is available at `/api/health` and `/api/experiment`. The experiment endpoint accepts synthetic experiment parameters only and does not accept PIN values.

## Deployment

This repository includes a Dockerfile and Hugging Face Spaces metadata. Create a Docker Space and push this repository to it. The application listens on port 7860.

## Hugging Face deployment

See [Hugging Face Spaces deployment](docs/HUGGINGFACE_DEPLOYMENT.md) for the Docker Space setup and push commands.

## Scientific limitations

- PINs are uniformly sampled synthetic strings, not human-selected PIN distributions.
- Observer models are abstractions, not computer-vision or human-subject models.
- No empirical recordings, participant study, camera geometry, occlusion, glare, or measured behavioural data are included.
- Screen-and-hand observation can reveal the live mapping and may eliminate the proposed benefit.
- A simulated reduction in inference under an observer assumption is not evidence of real-world security.
- Usability, accessibility, and input-error trade-offs require separate empirical evaluation.

## Security and privacy

The application does not persist experiment inputs or results on the server. JSON export is generated in the browser. Do not enter real credentials or upload recordings. See [Security](docs/SECURITY.md) and [Threat Model](docs/THREAT_MODEL.md).

## Project structure

```text
src/                 React + TypeScript application and keypad
research/            Python synthetic experiment engine
server/              FastAPI research API and static frontend server
docs/                Architecture, security, threat model, methodology
Dockerfile           Optional single-container deployment\nrender.yaml          Render API service blueprint
.github/workflows/   Continuous integration
```

## Development status

- [x] Randomized keypad component and secure browser randomness
- [x] Session lifecycle and in-memory PIN clearing
- [x] Four experimental conditions
- [x] Five parameterized synthetic observer models
- [x] Reproducible CLI and confidence intervals
- [x] Integrated React research dashboard and Python API
- [x] Render API deployment configuration
- [x] Automated CI workflow
- [ ] Final clean-environment CI verification
- [ ] Independent security review
- [ ] Human-subject usability and observer study

## License

Apache License 2.0. See [LICENSE](LICENSE).

## Creator

Rohit Manikrao Patil
