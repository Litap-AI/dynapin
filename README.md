# DynaPIN

**Dynamic Positional Authentication System**  
Version `0.2.0` · Security-first research prototype · Public research project

DynaPIN explores whether randomized numeric keypad layouts can reduce PIN inference from observed finger trajectories while maintaining usable input.

## Safety notice

**This is not production authentication software. Do not enter a real PIN.**

The demo callback does not authenticate a user. This prototype has not been independently audited and must not protect accounts, payments, devices, or sensitive information. A camera that sees both the display and the hand may still map touches to digits. Randomization is a research hypothesis, not a security guarantee.

## v0.2 changes

- Secure random interval generation using Web Crypto.
- Rejection-sampled bounded integers.
- Pointer-aware reshuffle scheduling.
- Session interruption handling on window blur and page visibility loss.
- PIN clearing after callback completion/failure and on teardown.
- No browser storage or PIN logging.
- Unit and component tests with Vitest and Testing Library.
- Threat model, security notes, and research experiment plan.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Modern browser with Web Crypto support

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Web Crypto is available on localhost in supported browsers.

## Run tests and build

```bash
npm test
npm run build
```

## Project structure

```text
dynapin-v0.2.0/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── EXPERIMENT_PLAN.md
│   ├── SECURITY.md
│   └── THREAT_MODEL.md
├── src/
│   ├── components/
│   │   ├── DynaPIN.tsx
│   │   └── DynaPIN.test.tsx
│   ├── core/
│   │   ├── random.ts
│   │   ├── random.test.ts
│   │   ├── scheduler.ts
│   │   └── scheduler.test.ts
│   ├── test/setup.ts
│   ├── App.tsx
│   ├── App.css
│   └── main.tsx
├── package.json
├── vite.config.ts
└── tsconfig*.json
```

## Component API

```tsx
<DynaPIN
  pinLength={4}
  minIntervalMs={1500}
  maxIntervalMs={3500}
  onSubmit={async (pin) => {
    // Connect only to a properly designed authentication service.
  }}
/>
```

The `onSubmit` callback receives the PIN. The consumer is responsible for handling it securely. Never log it, persist it in plaintext, or expose it through telemetry.

## Research conditions

- A: Fixed keypad
- B: Randomized per session
- C: Randomized at random intervals
- D: Randomized after each accepted digit

Evaluate movement-only, screen-only, and screen-and-hand observation separately. Use synthetic PINs and consented recordings.

## Development status

- [x] v0.1 web demonstration
- [x] v0.2 security-first refactor foundation
- [x] Randomness and scheduler tests
- [x] Component interaction tests
- [x] Initial threat model and experiment plan
- [ ] Run and verify test suite in target environment
- [ ] Independent security review
- [ ] Android SDK
- [ ] iOS SDK
- [ ] Computer-vision benchmark

## Public repository setup

Suggested repository: `Litap-AI/dynapin`

Before publishing, review the README and license, run `npm install`, `npm test`, and `npm run build`, then push the source repository. Do not commit `node_modules`, build output, real PINs, recordings, or secrets.

## License

Apache-2.0. See `LICENSE`.

## Creator

Rohit Manikrao Patil

