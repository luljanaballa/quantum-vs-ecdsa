// Shor's algorithm, the quantum "key" that opens the lock.
//
// Shor (1994) breaks both the factoring that RSA relies on and the discrete
// logarithm that ECDSA relies on. Its engine is PERIOD FINDING: for a chosen
// a, the function f(x) = aˣ mod N repeats with some period r (the smallest
// r > 0 where aʳ ≡ 1 mod N). A classical computer has to scan x = 1, 2, 3, …
// to find r; a quantum computer gets the whole function into superposition and
// reads r out in essentially one shot with the Quantum Fourier Transform.
//
// This file does the classical maths around that quantum step, so the demo can
// show what a quantum computer would return and how the period cracks the key.

export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

// (base^exp) mod m, without overflowing for the small numbers used here.
export function modpow(base, exp, m) {
  base = ((base % m) + m) % m;
  let result = 1;
  while (exp > 0) {
    if (exp & 1) result = (result * base) % m;
    base = (base * base) % m;
    exp = Math.floor(exp / 2);
  }
  return result;
}

// One period of f(x) = aˣ mod N, for drawing the repeating pattern.
export function sequence(a, N, count) {
  const out = [];
  for (let x = 0; x < count; x++) out.push(modpow(a, x, N));
  return out;
}

// The period r: the quantum computer finds this fast; classically we scan.
export function findPeriod(a, N) {
  if (gcd(a, N) !== 1) return null; // a shares a factor with N already
  let value = a % N;
  let r = 1;
  while (value !== 1) {
    value = (value * a) % N;
    r++;
    if (r > N) return null;
  }
  return r;
}

// Continued-fraction expansion of num/den, e.g. 3/8 → [0; 2, 1, 2].
export function continuedFraction(num, den) {
  const terms = [];
  while (den !== 0) {
    terms.push(Math.floor(num / den));
    [num, den] = [den, num % den];
  }
  return terms;
}

// The convergents (successive best fractions) of a continued fraction.
export function convergents(terms) {
  const out = [];
  let [hPrev, h] = [0, 1];
  let [kPrev, k] = [1, 0];
  for (const t of terms) {
    [hPrev, h] = [h, t * h + hPrev];
    [kPrev, k] = [k, t * k + kPrev];
    out.push({ num: h, den: k });
  }
  return out;
}

// A real quantum computer does not hand you r directly: it measures a value
// c close to s·Q/r for some s, where Q is the size of the counting register.
// Shor recovers r as the denominator of a convergent of c/Q. This reproduces
// that post-processing, so the demo shows the genuine recovery step.
export function recoverPeriod(a, N, measured, Q) {
  for (const { den } of convergents(continuedFraction(measured, Q))) {
    if (den > 1 && den <= N && modpow(a, den, N) === 1) return den;
  }
  return null;
}

// With the period r in hand, the factors fall out: if r is even and
// a^(r/2) ≢ −1 mod N, then gcd(a^(r/2) ± 1, N) are factors of N.
export function factorsFromPeriod(a, N, r) {
  if (r % 2 !== 0) return null;
  const half = modpow(a, r / 2, N);
  if (half === N - 1) return null; // the unlucky case; pick another a
  const f1 = gcd(half - 1, N);
  const f2 = gcd(half + 1, N);
  const factors = [f1, f2].filter(f => f > 1 && f < N);
  return factors.length ? [...new Set(factors)].sort((x, y) => x - y) : null;
}

// The whole classical-plus-period pipeline, i.e. what Shor outputs for N.
export function factor(N, a) {
  if (N % 2 === 0) return { factors: [2, N / 2], a: null, r: null, note: "even" };
  const g = gcd(a, N);
  if (g !== 1) return { factors: [g, N / g], a, r: null, note: "lucky-gcd" };
  const r = findPeriod(a, N);
  if (r === null) return { factors: null, a, r: null, note: "no-period" };
  const factors = factorsFromPeriod(a, N, r);
  return { factors, a, r, note: factors ? "ok" : "bad-a" };
}
