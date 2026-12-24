# Security Notes

## Safe use

This is a research demonstration only. Do not enter a real PIN or password. The included callback does not authenticate a user.

## Implemented in v0.2

- Web Crypto API for bounded random integers and Fisher-Yates shuffling.
- Rejection sampling to avoid modulo bias.
- Randomized interval selection using the secure random helper.
- Reshuffle timer defers when a pointer is active.
- PIN is cleared after callback resolution/rejection and on interruption.
- No localStorage, sessionStorage, console logging, or network request for the PIN.

## Important limitations

JavaScript cannot guarantee memory zeroization. Browser code cannot protect itself from a compromised browser, extension with sufficient permissions, or compromised operating system. A camera seeing both the keypad and the hand may still identify the touched digit. Randomized layouts are a mitigation hypothesis, not a security guarantee.

## Production requirements not implemented

- Server-side PIN verification using a suitable salted password hashing/KDF design.
- Rate limiting, lockout policy, abuse monitoring, and secure recovery.
- CSRF/origin protections where relevant.
- Trusted input and secure display considerations on native platforms.
- Accessibility review with assistive technologies.
- Independent penetration test and cryptographic review.
