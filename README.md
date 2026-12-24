# DynaPIN

**Dynamic Positional Authentication System**  
Version: 0.2.0 · Security-first research prototype

DynaPIN explores whether randomized numeric keypad layouts can reduce PIN inference from observed finger trajectories while maintaining usable input.

## Safety notice

**This is not production authentication software. Do not enter a real PIN.** The included callback is a demonstration only. This prototype has not been independently audited and must not protect accounts, payments, devices, or sensitive information.

A camera that sees both the display and the hand may still map touches to digits. Randomization is a research hypothesis, not a security guarantee.

## v0.2.0

- Web Crypto-based bounded random integers and Fisher-Yates digit shuffling.
- Cryptographically randomized interval selection.
- Pointer-aware keypad scheduling.
- Session interruption handling on focus/visibility loss.
- PIN clearing after callback completion/failure and component teardown.
- No local/session storage or PIN logging.
- Vitest and Testing Library unit/component tests.
- Threat model, security notes, architecture and experiment plan.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm.

```bash
npm install
npm run dev
```

## Test and build

```bash
npm test
npm run build
```

## Research conditions

A. Fixed keypad  
B. Randomized per session  
C. Randomized at random intervals  
D. Randomized after each accepted digit

Evaluate movement-only, screen-only, and screen-and-hand observation separately. Use synthetic PINs and consented recordings only.

## Project status

- [x] Web prototype
- [x] Secure randomization helper
- [x] Random interval scheduler
- [x] Initial security lifecycle handling
- [x] Automated test suite included
- [x] Initial threat model and research plan
- [ ] Run tests in target environment
- [ ] Independent security review
- [ ] Android and iOS SDKs
- [ ] Computer-vision benchmark

See `docs/` for the architecture, security notes, threat model and experiment plan.

## License

Apache-2.0. See [LICENSE](LICENSE).
