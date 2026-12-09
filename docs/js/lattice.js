// Lattices, the shield that survives the quantum attack.
//
// ML-DSA (the post-quantum signature in mojo-chain) rests on lattice problems.
// A lattice is all the integer combinations of some basis vectors. Two problems
// are believed hard even for a quantum computer:
//   • SVP – find the shortest non-zero lattice vector
//   • CVP – find the lattice vector closest to a given target
// With a "good" (nearly orthogonal) basis these look easy; with a "bad" (long,
// skewed) basis that generates the SAME lattice they are very hard. Shor's
// algorithm gives no shortcut here, which is why lattice schemes are the main
// NIST post-quantum standard.

export function add(u, v) {
  return [u[0] + v[0], u[1] + v[1]];
}
export function scale(k, v) {
  return [k * v[0], k * v[1]];
}
export function norm(v) {
  return Math.hypot(v[0], v[1]);
}
export function dot(u, v) {
  return u[0] * v[0] + u[1] * v[1];
}

// A lattice point i·b1 + j·b2.
export function point(b1, b2, i, j) {
  return add(scale(i, b1), scale(j, b2));
}

// Every lattice point i·b1 + j·b2 with |i|,|j| ≤ range.
export function points(b1, b2, range) {
  const out = [];
  for (let i = -range; i <= range; i++) {
    for (let j = -range; j <= range; j++) out.push({ i, j, v: point(b1, b2, i, j) });
  }
  return out;
}

// Shortest non-zero lattice vector within the search range (brute force).
export function shortestVector(b1, b2, range = 6) {
  let best = null;
  for (let i = -range; i <= range; i++) {
    for (let j = -range; j <= range; j++) {
      if (i === 0 && j === 0) continue;
      const v = point(b1, b2, i, j);
      const n = norm(v);
      if (!best || n < best.norm - 1e-9) best = { i, j, v, norm: n };
    }
  }
  return best;
}

// Lattice vector closest to target (brute force), the CVP.
export function closestVector(b1, b2, target, range = 6) {
  let best = null;
  for (let i = -range; i <= range; i++) {
    for (let j = -range; j <= range; j++) {
      const v = point(b1, b2, i, j);
      const d = norm([v[0] - target[0], v[1] - target[1]]);
      if (!best || d < best.dist - 1e-9) best = { i, j, v, dist: d };
    }
  }
  return best;
}

// How orthogonal a basis is. 1 means perpendicular (an easy, "good" basis);
// near 0 means long and skewed (a hard, "bad" basis). It is |sin θ| between
// the two basis vectors, which also scales the basis-reduction difficulty.
export function orthogonality(b1, b2) {
  const n1 = norm(b1);
  const n2 = norm(b2);
  if (n1 === 0 || n2 === 0) return 0;
  const cos = dot(b1, b2) / (n1 * n2);
  return Math.sqrt(Math.max(0, 1 - cos * cos));
}

// Round-off ("Babai") solver using a basis: project the target onto each basis
// vector and round. With a good basis it lands on the true closest point; with
// a bad basis it misses – the visual heart of why the basis quality matters.
export function babaiRound(b1, b2, target) {
  const det = b1[0] * b2[1] - b1[1] * b2[0];
  if (det === 0) return null;
  // solve target = i·b1 + j·b2 over the reals, then round i and j
  const i = (target[0] * b2[1] - target[1] * b2[0]) / det;
  const j = (b1[0] * target[1] - b1[1] * target[0]) / det;
  const ri = Math.round(i);
  const rj = Math.round(j);
  return { i: ri, j: rj, v: point(b1, b2, ri, rj) };
}
