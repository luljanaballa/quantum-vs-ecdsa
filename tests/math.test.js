import { test } from "node:test";
import assert from "node:assert/strict";
import { Curve, modInverse, mod, INFINITY } from "../docs/js/ec.js";
import { gcd, modpow, findPeriod, continuedFraction, convergents, recoverPeriod, factorsFromPeriod, factor, sequence } from "../docs/js/shor.js";
import { shortestVector, closestVector, babaiRound, orthogonality, point } from "../docs/js/lattice.js";
import { classicalLog10, shorLog10, curve } from "../docs/js/complexity.js";

// ---------- elliptic curve ----------
// y² = x³ + 2x + 2 over F₁₇, a standard textbook curve with generator (5,1)
// of order 19.
const C = new Curve(2, 2, 17);
const G = { x: 5, y: 1 };

test("modInverse is a true inverse", () => {
  for (let a = 1; a < 17; a++) assert.equal(mod(a * modInverse(a, 17), 17), 1);
});

test("the generator and its multiples stay on the curve", () => {
  let acc = INFINITY;
  for (let k = 1; k <= 19; k++) {
    acc = C.add(acc, G);
    assert.ok(C.isOnCurve(acc), `${k}·G off curve`);
  }
});

test("point addition matches known multiples of (5,1)", () => {
  assert.deepEqual(C.scalarMul(2, G), { x: 6, y: 3 });
  assert.deepEqual(C.scalarMul(9, G), { x: 7, y: 6 });
  assert.equal(C.scalarMul(19, G), INFINITY); // order is 19
});

test("P + (−P) = O", () => {
  const P = C.scalarMul(4, G);
  assert.equal(C.add(P, C.negate(P)), INFINITY);
});

test("the group order equals the point count", () => {
  assert.equal(C.order(G), 19);
  assert.equal(C.points().length, 19);
});

test("brute-force discrete log recovers the secret", () => {
  const d = 13;
  const P = C.scalarMul(d, G);
  const found = C.bruteDiscreteLog(G, P);
  assert.equal(found.d, 13);
  assert.equal(found.tries, 13);
});

// ---------- Shor ----------
test("gcd and modpow", () => {
  assert.equal(gcd(48, 18), 6);
  assert.equal(modpow(7, 4, 15), 1); // 7⁴ = 2401 ≡ 1 mod 15
});

test("period finding for a^x mod N", () => {
  assert.equal(findPeriod(7, 15), 4); // 7,4,13,1,…
  assert.equal(findPeriod(2, 21), 6); // 2,4,8,16,11,1,…
  assert.equal(findPeriod(6, 15), null); // gcd(6,15)=3, not coprime
});

test("the sequence is periodic with that period", () => {
  const r = findPeriod(2, 21);
  const s = sequence(2, 21, r + 1);
  assert.equal(s[0], s[r]); // wraps back to 1
});

test("continued fraction and convergents of 3/8", () => {
  assert.deepEqual(continuedFraction(3, 8), [0, 2, 1, 2]);
  assert.deepEqual(convergents([0, 2, 1, 2]).at(-1), { num: 3, den: 8 });
});

test("recoverPeriod gets r from a quantum-style measurement", () => {
  // N=15, a=7, period r=4, register Q=16; a measurement near s·Q/r = 4 (s=1)
  assert.equal(recoverPeriod(7, 15, 4, 16), 4);
  // s=3 → 12/16 = 3/4, denominator 4
  assert.equal(recoverPeriod(7, 15, 12, 16), 4);
});

test("factoring 15 and 21 from the period", () => {
  assert.deepEqual(factorsFromPeriod(7, 15, 4), [3, 5]);
  assert.deepEqual(factor(21, 2).factors, [3, 7]);
  assert.deepEqual(factor(15, 7).factors, [3, 5]);
});

test("an unlucky base is reported, not wrong", () => {
  // 14² ≡ 1 mod 15 with 14 ≡ −1, so a=14 gives the useless case
  assert.equal(factorsFromPeriod(14, 15, 2), null);
});

// ---------- lattice ----------
test("shortest vector of an orthonormal basis is a unit step", () => {
  const sv = shortestVector([1, 0], [0, 1], 4);
  assert.equal(sv.norm, 1);
});

test("the same lattice, good vs bad basis, has the same shortest vector", () => {
  // good basis
  const good = shortestVector([1, 0], [0, 1], 6);
  // a bad basis for the SAME integer lattice: b1'=(1,0), b2'=(5,1)
  const bad = shortestVector([1, 0], [5, 1], 6);
  assert.equal(good.norm, bad.norm); // both find length 1
});

test("Babai rounding solves CVP with a good basis and can miss with a bad one", () => {
  const target = [2.9, 0.1];
  const good = babaiRound([1, 0], [0, 1], target);
  assert.deepEqual(good.v, [3, 0]);
  // the exact closest point, by brute force
  const exact = closestVector([1, 0], [5, 1], target, 8);
  const bad = babaiRound([1, 0], [5, 1], target);
  // with the skewed basis, Babai's answer need not be the closest
  const badDist = Math.hypot(bad.v[0] - target[0], bad.v[1] - target[1]);
  assert.ok(badDist >= exact.dist - 1e-9);
});

test("orthogonality is 1 for perpendicular, small for skewed", () => {
  assert.equal(orthogonality([1, 0], [0, 1]), 1);
  assert.ok(orthogonality([1, 0], [5, 1]) < 0.2);
});

// ---------- complexity ----------
test("classical cost dwarfs Shor at 256 bits", () => {
  assert.ok(classicalLog10(256) > 38); // > 10^38 operations
  assert.ok(shorLog10(256) < 8); // < 10^8 operations
  assert.ok(classicalLog10(256) > shorLog10(256) * 5);
});

test("curve data grows with key size", () => {
  const data = curve([16, 256]);
  assert.ok(data[1].classical > data[0].classical);
  assert.equal(data.length, 2);
});
