# DynaPIN v0.4 Threat Model

## Scope

This document describes the threat assumptions for the static browser prototype and its demonstration keypad. It is not a security certification.

## Assets

- PIN entered during a demonstration session
- Mapping between displayed digits and screen positions
- Session state and interaction timing
- Integrity of the keypad UI and callback boundary

## Threat actors and observation capabilities

| Attacker capability | Expected relevance |
|---|---|
| Shoulder surfing | Can observe screen and user |
| Movement-only video | Sees hand/finger movement but not keypad labels |
| Screen-and-hand video | Sees both the layout and touch activity |
| Screen recording | May capture the rendered keypad |
| Malicious browser extension | May inspect or modify page content |
| Compromised device / OS | Outside the protection boundary of this prototype |
| Network interception | No network transport is implemented in this demo |

## Security goals

1. Use cryptographically secure randomness for keypad permutations and interval selection.
2. Avoid reshuffling while a pointer interaction is active.
3. Clear the in-memory PIN after callback completion, interruption, or component teardown.
4. Avoid logging or persisting PIN data.
5. Make the demo limitations explicit.

## Non-goals

- Protecting against malware, a compromised browser, or a compromised operating system.
- Preventing observation when both screen and finger interactions are visible.
- Replacing rate limiting, secure credential storage, device attestation, or established authentication protocols.
- Claiming that randomization makes PINs unobservable.

## Known limitations

- A script running in the same page context may inspect UI state and events.
- Screen-and-hand recordings may allow direct mapping of each touch to its displayed digit.
- Browser blur and visibility events are best-effort lifecycle signals, not trusted security boundaries.
- JavaScript strings cannot be reliably zeroized from memory.
- Accessibility tools may expose labels and interaction semantics by design.
- This prototype has no backend, credential store, or real authentication verifier.

## Required production review

Before production use, obtain independent security review, define a trusted authentication architecture, conduct platform-specific testing, and evaluate accessibility impacts.
