# Shor vs ECDSA — why quantum computers break today's signatures

[![tests](https://github.com/luljanaballa/quantum-vs-ecdsa/actions/workflows/test.yml/badge.svg)](https://github.com/luljanaballa/quantum-vs-ecdsa/actions/workflows/test.yml)

**Live explainer:** https://luljanaballa.github.io/quantum-vs-ecdsa/

An interactive, visual explainer of one of the central facts in post-quantum cryptography: a large quantum computer running **Shor's algorithm** would break the **ECDSA** signatures behind Bitcoin, Ethereum and most of the web, while lattice-based **ML-DSA** (NIST FIPS 204) survives. It is the companion to [mojo-chain](https://github.com/luljanaballa/mojo-chain), a blockchain I built with exactly those post-quantum signatures — this project shows *why* that choice matters.

> Albanian version: [README.sq.md](README.sq.md)

<img src="docs/screenshot.png" alt="The interactive explainer: an elliptic curve with a highlighted public key" width="320">

## The four parts

1. **The lock** — ECDSA hides a secret `d` as a point `P = d·G` on an elliptic curve. Move the slider to pick a secret, watch `P = d·G` get built point by point, then run the brute-force attack and see the classical attacker try `d = 1, 2, 3, …` with no shortcut. (Toy curve so it fits on screen; the real one has ~256-bit keys.)
2. **Shor's key** — the quantum shortcut is *period finding*. For a base `a`, the function `aˣ mod N` repeats with a period `r`; the demo draws that period, then shows the real post-processing — a quantum measurement turned back into `r` with **continued fractions**, and the factors falling out. The same engine breaks the discrete logarithm ECDSA relies on.
3. **The shield** — lattices have no hidden period for Shor to find. Drag a target across a lattice and switch between a *tidy* and a *skewed* basis for the **same** lattice: the quick round-off solver lands on the closest point with the good basis and misses with the bad one, which is the hard problem ML-DSA stands on.
4. **The numbers** — the work to break a key as it grows (best classical attack vs. Shor, log scale), and the real price of quantum safety: key and signature sizes measured for mojo-chain.

## What's real here

The visuals are backed by correct, tested maths, not hand-waving:

- **real elliptic-curve arithmetic** over a finite field (point addition, doubling, scalar multiplication, discrete-log brute force) on the textbook curve `y² = x³ + 2x + 2 mod 17`;
- **real period finding and Shor post-processing** — modular exponentiation, continued fractions, convergents, recovering the period from a quantum-style measurement, and factoring from the period;
- **real lattice problems** — shortest and closest vector by search, Babai's round-off solver, and an orthogonality measure that explains good vs. bad bases.

What it does **not** do is run Shor on a real 256-bit key (no such quantum computer exists yet) — it demonstrates the mechanism honestly at a size you can see.

## Structure

```
docs/
  index.html, style.css     interactive single page (Albanian / English)
  js/ec.js                  finite-field elliptic curves and discrete log
  js/shor.js                period finding, continued fractions, factoring
  js/lattice.js             SVP, CVP, Babai rounding, basis quality
  js/complexity.js          classical vs Shor cost; mojo-chain size data
  js/app.js                 UI, canvas drawing, bilingual text
tests/                      19 unit tests (node:test)
.github/workflows/          runs the tests on every push
```

## Run it

No build step, no dependencies:

```bash
npm test     # 19 passing tests
npm start    # serves docs/ on http://localhost:3000
```

## Further reading

- NIST FIPS 204 — Module-Lattice-Based Digital Signature Standard (ML-DSA)
- P. Shor, *Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer* (1997)

## Author

Luljana Balla — M.Sc. student in Quantum Information Technology, "Aleksandër Moisiu" University of Durrës · MIT licence
