// Elliptic curves over a small prime field, for teaching.
//
// A curve is y² = x³ + ax + b (mod p). ECDSA, the signature Bitcoin and
// Ethereum use, lives on a huge version of this (secp256k1, p ≈ 2²⁵⁶). The
// security rests on the "elliptic-curve discrete logarithm problem": given a
// base point G and a public point P = d·G, find the secret d. Here we use a
// tiny p so the whole curve fits on screen and the attack can be watched.

export function mod(n, p) {
  return ((n % p) + p) % p;
}

// Modular inverse via the extended Euclidean algorithm. Returns null when a
// has no inverse mod p (only happens for non-prime p).
export function modInverse(a, p) {
  a = mod(a, p);
  let [old_r, r] = [a, p];
  let [old_s, s] = [1, 0];
  while (r !== 0) {
    const q = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  if (old_r !== 1) return null;
  return mod(old_s, p);
}

const O = null; // the point at infinity (the group's identity element)
export const INFINITY = O;

export class Curve {
  constructor(a, b, p) {
    this.a = a;
    this.b = b;
    this.p = p;
  }

  isOnCurve(P) {
    if (P === O) return true;
    const { x, y } = P;
    return mod(y * y, this.p) === mod(x * x * x + this.a * x + this.b, this.p);
  }

  negate(P) {
    if (P === O) return O;
    return { x: P.x, y: mod(-P.y, this.p) };
  }

  add(P, Q) {
    if (P === O) return Q;
    if (Q === O) return P;
    if (P.x === Q.x && mod(P.y + Q.y, this.p) === 0) return O; // P + (−P) = O
    let m;
    if (P.x === Q.x && P.y === Q.y) {
      // doubling: slope = (3x² + a) / (2y)
      const inv = modInverse(2 * P.y, this.p);
      m = mod((3 * P.x * P.x + this.a) * inv, this.p);
    } else {
      // addition: slope = (y₂ − y₁) / (x₂ − x₁)
      const inv = modInverse(Q.x - P.x, this.p);
      m = mod((Q.y - P.y) * inv, this.p);
    }
    const x3 = mod(m * m - P.x - Q.x, this.p);
    const y3 = mod(m * (P.x - x3) - P.y, this.p);
    return { x: x3, y: y3 };
  }

  // k·G = G + G + … + G (k times). Returns every intermediate point so the
  // "bouncing around the curve" can be animated.
  scalarMulSteps(k, G) {
    const steps = [];
    let acc = O;
    for (let i = 0; i < k; i++) {
      acc = this.add(acc, G);
      steps.push(acc);
    }
    return steps;
  }

  scalarMul(k, G) {
    let acc = O;
    for (let i = 0; i < k; i++) acc = this.add(acc, G);
    return acc;
  }

  // Every point (x, y) on the curve, plus the point at infinity.
  points() {
    const pts = [O];
    for (let x = 0; x < this.p; x++) {
      const rhs = mod(x * x * x + this.a * x + this.b, this.p);
      for (let y = 0; y < this.p; y++) {
        if (mod(y * y, this.p) === rhs) pts.push({ x, y });
      }
    }
    return pts;
  }

  // The order of G: how many times you add G to itself before returning to O.
  // This is the size of the key space for a base point.
  order(G) {
    let acc = this.add(O, G);
    let n = 1;
    while (acc !== O) {
      acc = this.add(acc, G);
      n++;
      if (n > this.p * 2 + 2) return n; // safety for degenerate inputs
    }
    return n;
  }

  // The attacker's job: given G and a public key P, try d = 1, 2, 3, … until
  // d·G = P. On a real curve d has ~256 bits and this never finishes; here it
  // returns the secret d and how many additions it took.
  bruteDiscreteLog(G, P, limit = this.p * 2 + 2) {
    let acc = O;
    for (let d = 1; d <= limit; d++) {
      acc = this.add(acc, G);
      if (acc !== O && P !== O && acc.x === P.x && acc.y === P.y) {
        return { d, tries: d };
      }
    }
    return { d: null, tries: limit };
  }
}
