// How the work to break a key scales, classically vs. with Shor on a quantum
// computer. These are order-of-magnitude teaching estimates, not exact counts.
//
// For an elliptic-curve key of n bits:
//   • best classical attack (Pollard's rho) ≈ 2^(n/2) operations
//   • Shor on a quantum computer ≈ n³ operations (polynomial)
// The gap is the whole point: at 256 bits the classical attack is astronomically
// large, while Shor's is a few million operations.

// log10 of the classical operation count for an n-bit elliptic-curve key.
export function classicalLog10(bits) {
  return (bits / 2) * Math.log10(2);
}

// log10 of Shor's operation count for an n-bit key (~ n³, small constant).
export function shorLog10(bits) {
  return Math.log10(Math.pow(bits, 3));
}

// Turn a log10 figure into a short human string: "10^39", "3.4 million", …
export function humanFromLog10(log10) {
  if (log10 < 6) {
    const n = Math.pow(10, log10);
    return Math.round(n).toLocaleString("en-US");
  }
  const exp = Math.floor(log10);
  return `10^${exp}`;
}

// Rough years to break, assuming a machine doing `opsPerSecond` operations/s.
export function yearsFromLog10(log10, opsPerSecond = 1e12) {
  const secondsLog10 = log10 - Math.log10(opsPerSecond);
  return secondsLog10 - Math.log10(60 * 60 * 24 * 365);
}

// Data points for the comparison chart, across common key sizes.
export function curve(bitSizes = [16, 32, 64, 128, 160, 192, 224, 256]) {
  return bitSizes.map(bits => ({
    bits,
    classical: classicalLog10(bits),
    shor: shorLog10(bits)
  }));
}

// Real figures measured for mojo-chain (npm run benchmark, Node 22), so the
// size comparison in the demo uses the project's own numbers.
export const SCHEMES = [
  { id: "ecdsa", label: "ECDSA (secp256k1)", quantumSafe: false, publicKey: 65, signature: 71, tx: 628 },
  { id: "ml-dsa", label: "ML-DSA-65 (FIPS 204)", quantumSafe: true, publicKey: 1952, signature: 3309, tx: 10881 },
  { id: "hybrid", label: "Hybrid ECDSA + ML-DSA", quantumSafe: true, publicKey: 2017, signature: 3380, tx: 11155 }
];
