# DynaPIN v0.2 Threat Model

## Scope
This document describes threat assumptions for the browser prototype. It is not a security certification.

## Assets
- PIN entered during a demonstration session
- Mapping between displayed digits and screen positions
- Session state and interaction timing
- Integrity of keypad UI and callback boundary

## Threat actors and observation capabilities

| Attacker capability | Expected relevance |
|---|---|
| Shoulder surfing | Can observe screen and user |
| Movement-only video | Sees hand/finger movement but not keypad labels |
| Screen-and-hand video | Sees both layout and touch activity |
| Screen recording | May capture rendered keypad |
| Malicious browser extension | May inspect or modify page content |
| Compromised device / OS | Outside prototype protection boundary |
| Network interception | No network transport in this demo |

## Security goals
1. Use cryptographically secure randomness for keypad permutations and interval selection.
2. Avoid reshuffling while a pointer interaction is active.
3. Clear in-memory PIN after callback completion, interruption, or component teardown.
4. Avoid logging or persisting PIN data.
5. Make demo limitations explicit.

## Non-goals
- Protecting against malware, compromised browsers, extensions, or operating systems.
- Preventing observation when both screen and finger interactions are visible.
- Replacing rate limiting, secure credential storage, or established authentication protocols.
- Claiming that randomization makes PINs unobservable.

## Known limitations
- Script in the same page context may inspect UI state and events.
- Screen-and-hand recordings may map each touch to its displayed digit.
- Browser blur and visibility events are best-effort signals, not trusted security boundaries.
- JavaScript strings cannot be reliably zeroized.
- Accessibility tools may expose labels and interaction semantics by design.
- No backend, credential store, or real authentication verifier exists.

## Required production review
Obtain independent security review, define a trusted authentication architecture, conduct platform-specific testing, and evaluate accessibility impacts.