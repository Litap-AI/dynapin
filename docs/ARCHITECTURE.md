# DynaPIN Architecture v0.2

## Modules

- `core/random.ts`: cryptographically secure bounded integers and digit permutations.
- `core/scheduler.ts`: randomized interval selection.
- `components/DynaPIN.tsx`: keypad UI and interaction lifecycle.
- `App.tsx`: demonstration integration callback.

## Design boundaries

The UI component collects input and passes it to a callback. It is not an authentication provider. A production application must supply a carefully designed verification service and must not log or persist plaintext PINs.

## Universal SDK direction

The browser implementation is the reference prototype. Future Android and iOS implementations should share documented behavioural requirements and test vectors, but use platform-native secure input, lifecycle, accessibility, and authentication APIs.
