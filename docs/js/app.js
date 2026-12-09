import { Curve, INFINITY } from "./ec.js";
import { sequence, findPeriod, continuedFraction, convergents, recoverPeriod, factor, modpow, gcd } from "./shor.js";
import { points as latticePoints, shortestVector, closestVector, babaiRound, orthogonality, norm } from "./lattice.js";
import { curve as complexityCurve, classicalLog10, shorLog10, humanFromLog10, SCHEMES } from "./complexity.js";

// ---------------- translations ----------------
const UI = {
  en: {
    "lang": "SQ",
    tagline: "why quantum computers break today's signatures",
    "tab.lock": "1 · The lock", "tab.key": "2 · Shor's key", "tab.shield": "3 · The shield", "tab.numbers": "4 · The numbers",
    "lock.title": "The lock: elliptic-curve signatures",
    "lock.intro": "ECDSA — the signature behind Bitcoin, Ethereum and most of the web — hides a secret number <b>d</b> (the private key) as a point <b>P = d·G</b> on an elliptic curve (the public key). Anyone can compute P from d; going back from P to d is the hard part. Pick a secret and watch.",
    "lock.secret": "Secret key d", "lock.animate": "Build P = d·G step by step",
    "lock.attackTitle": "The classical attacker",
    "lock.attackIntro": "To recover d from the public key P, a classical computer has no shortcut: it tries d = 1, 2, 3, … until d·G = P.",
    "lock.attackRun": "Run the brute-force attack",
    "lock.attackNote": "On this toy curve that takes a handful of tries. On the real secp256k1 curve d has about 256 bits, so this same search would need more steps than there are atoms in the observable universe — which is exactly why ECDSA is safe against ordinary computers.",
    "key.title": "Shor's key: period finding",
    "key.intro": "In 1994 Peter Shor found a quantum shortcut. Its engine is <b>period finding</b>: for a chosen base <b>a</b>, the function <b>f(x) = aˣ mod N</b> repeats with some period <b>r</b>. A classical computer must scan to find r; a quantum computer reads it out almost at once with the Quantum Fourier Transform. That one step cracks both the factoring RSA relies on and the discrete logarithm ECDSA relies on.",
    "key.base": "base a",
    "key.quantumTitle": "What the quantum computer returns",
    "key.quantumIntro": "The quantum measurement gives a number close to s·Q/r. Shor turns it back into the period r with continued fractions, and the factors of N fall out. Here is that recovery for the chosen N and a:",
    "shield.title": "The shield: lattices (ML-DSA)",
    "shield.intro": "Shor needs a hidden <i>period</i> or <i>cycle</i> to attack. Lattice problems have none. A lattice is every integer combination of some basis vectors. Finding the point closest to a target is easy with a tidy basis and hard with a skewed one that builds the <b>same</b> lattice — and no efficient quantum algorithm is known. This is why ML-DSA (NIST FIPS 204), the signature mojo-chain uses, resists quantum attack.",
    "shield.basis": "Basis", "shield.good": "Good (tidy)", "shield.bad": "Bad (skewed)",
    "shield.drag": "Drag the target. Both bases build the same lattice.",
    "num.title": "The numbers",
    "num.intro": "Two comparisons. First, the work to break an elliptic-curve key as it grows — the best classical attack against Shor's quantum attack. Second, the price of quantum safety: ML-DSA's keys and signatures are far larger than ECDSA's.",
    "num.breakTitle": "Operations to break a key (log scale)",
    "num.sizeTitle": "Size per transaction (bytes)",
    "num.sizeNote": "Measured for mojo-chain (Node 22). ML-DSA adds only a few milliseconds per signature, but each transaction grows from about 0.6 KB to about 11 KB. For blockchains the real cost of post-quantum security is storage and bandwidth, not speed.",
    footer: "An interactive explainer by Luljana Balla ·",
    // dynamic
    curveCap: (d, P) => `The curve y² = x³ + 2x + 2 over the field of 17. The glowing point is the public key <b>P = ${d}·G = (${P.x}, ${P.y})</b>. The green point is the base G = (5, 1).`,
    curveCapInf: d => `d = ${d} reaches the point at infinity — the identity of the group.`,
    animating: k => `Adding G to itself: step ${k}…`,
    attackTrying: "Trying d = 1, 2, 3, …",
    attackFound: (d, t) => `Found it: the secret was <span class="big">d = ${d}</span>, after ${t} tries.`,
    periodCap: (a, N, r) => r ? `f(x) = ${a}ˣ mod ${N} repeats every <b>r = ${r}</b> steps (the dashed line). That hidden period is what a quantum computer finds instantly.` : `${a} shares a factor with ${N}, so there is no period to find — but gcd already gives a factor.`,
    stepSeq: (a, N, seq) => `The sequence ${a}⁰, ${a}¹, ${a}² … mod ${N} is <code>${seq.join(", ")}, …</code>`,
    stepMeasure: (m, Q) => `A quantum measurement returns <code>${m}</code> out of Q = ${Q}, i.e. the fraction ${m}/${Q}.`,
    stepCF: (cf) => `Continued fraction of that: <code>[${cf.join("; ")}]</code>.`,
    stepPeriod: (r) => `Its convergents give the period <code>r = ${r}</code>.`,
    stepFactor: (a, r, half, f) => `Since r is even, gcd(${a}^${r / 2} ∓ 1, N) = gcd(${half} ∓ 1, N) = <code>${f.join(" and ")}</code>.`,
    stepWin: (N, f) => `${N} = ${f[0]} × ${f[1]} — the key is broken.`,
    stepBad: "This base hit the unlucky case (a^(r/2) ≡ −1). A real run just picks another base.",
    latticeCap: (basis, exact, babai, ortho) => {
      const ok = babai.v[0] === exact.v[0] && babai.v[1] === exact.v[1];
      const q = basis === "good" ? "tidy" : "skewed";
      return `With the <b>${q}</b> basis (orthogonality ${ortho.toFixed(2)}), the quick round-off solver ${ok ? "lands on" : "<b>misses</b>"} the true closest point. ${ok ? "Easy." : "Finding the real closest point now means searching — the hard problem a quantum computer cannot shortcut."}`;
    },
    complexityCap: "Blue: best classical attack (≈2^(n/2)). Pink: Shor on a quantum computer (≈n³). At 256 bits the classical bar is about 10^38 operations; Shor's is a few million.",
    classical: "Classical", shor: "Shor (quantum)", bits: "key size (bits)", ops: "operations (log₁₀)"
  },
  sq: {
    "lang": "EN",
    tagline: "pse kompjuterët kuantikë thyejnë nënshkrimet e sotme",
    "tab.lock": "1 · Bllokimi", "tab.key": "2 · Çelësi i Shor-it", "tab.shield": "3 · Mburoja", "tab.numbers": "4 · Numrat",
    "lock.title": "Bllokimi: nënshkrimet me kurbë eliptike",
    "lock.intro": "ECDSA — nënshkrimi pas Bitcoin-it, Ethereum-it dhe pjesës më të madhe të internetit — e fsheh një numër sekret <b>d</b> (çelësin privat) si një pikë <b>P = d·G</b> në një kurbë eliptike (çelësi publik). Kushdo e llogarit P nga d; kthimi nga P te d është pjesa e vështirë. Zgjidh një sekret dhe shiko.",
    "lock.secret": "Çelësi sekret d", "lock.animate": "Ndërto P = d·G hap pas hapi",
    "lock.attackTitle": "Sulmuesi klasik",
    "lock.attackIntro": "Për të gjetur d nga çelësi publik P, një kompjuter klasik s'ka shkurtore: provon d = 1, 2, 3, … derisa d·G = P.",
    "lock.attackRun": "Nis sulmin me forcë brutale",
    "lock.attackNote": "Në këtë kurbë lodër mjaftojnë pak prova. Në kurbën e vërtetë secp256k1, d ka rreth 256 bit, ndaj kjo kërkim do të kërkonte më shumë hapa se sa ka atome në univers — pikërisht prandaj ECDSA është e sigurt ndaj kompjuterëve të zakonshëm.",
    "key.title": "Çelësi i Shor-it: gjetja e periodës",
    "key.intro": "Në 1994 Peter Shor gjeti një shkurtore kuantike. Motori i saj është <b>gjetja e periodës</b>: për një bazë <b>a</b>, funksioni <b>f(x) = aˣ mod N</b> përsëritet me një periodë <b>r</b>. Një kompjuter klasik duhet të skanojë për ta gjetur r; një kompjuter kuantik e lexon menjëherë me Transformimin Kuantik të Furierit. Ai hap i vetëm thyen edhe faktorizimin që përdor RSA, edhe logaritmin diskret që përdor ECDSA.",
    "key.base": "baza a",
    "key.quantumTitle": "Çfarë kthen kompjuteri kuantik",
    "key.quantumIntro": "Matja kuantike jep një numër afër s·Q/r. Shor-i e kthen në periodën r me thyesa të vazhduara, dhe faktorët e N dalin vetë. Ja ai rikuperim për N-në dhe a-në e zgjedhur:",
    "shield.title": "Mburoja: rrjetat (ML-DSA)",
    "shield.intro": "Shor-it i duhet një <i>periodë</i> ose <i>cikël</i> i fshehur për të sulmuar. Problemet e rrjetave s'kanë asnjë. Një rrjetë janë të gjitha kombinimet me numra të plotë të disa vektorëve bazë. Të gjesh pikën më të afërt me një objektiv është e lehtë me një bazë të rregullt dhe e vështirë me një bazë të shtrembër që ndërton të <b>njëjtën</b> rrjetë — dhe nuk njihet asnjë algoritëm kuantik efikas. Prandaj ML-DSA (NIST FIPS 204), nënshkrimi që përdor mojo-chain, i reziston kuantikut.",
    "shield.basis": "Baza", "shield.good": "E mirë (e rregullt)", "shield.bad": "E keqe (e shtrembër)",
    "shield.drag": "Tërhiq objektivin. Të dyja bazat ndërtojnë të njëjtën rrjetë.",
    "num.title": "Numrat",
    "num.intro": "Dy krahasime. Së pari, puna për të thyer një çelës kurbe eliptike ndërsa rritet — sulmi më i mirë klasik përballë sulmit kuantik të Shor-it. Së dyti, çmimi i sigurisë kuantike: çelësat dhe nënshkrimet e ML-DSA janë shumë më të mëdhenj se të ECDSA.",
    "num.breakTitle": "Operacione për të thyer një çelës (shkallë log)",
    "num.sizeTitle": "Madhësia për transaksion (bajt)",
    "num.sizeNote": "Matur për mojo-chain (Node 22). ML-DSA shton vetëm pak milisekonda për nënshkrim, por çdo transaksion rritet nga rreth 0.6 KB në rreth 11 KB. Për blockchain-et kostoja e vërtetë e sigurisë post-kuantike është hapësira dhe trafiku, jo shpejtësia.",
    footer: "Shpjegues interaktiv nga Luljana Balla ·",
    curveCap: (d, P) => `Kurba y² = x³ + 2x + 2 mbi fushën e 17. Pika ndriçuese është çelësi publik <b>P = ${d}·G = (${P.x}, ${P.y})</b>. Pika jeshile është baza G = (5, 1).`,
    curveCapInf: d => `d = ${d} arrin pikën në pafundësi — identiteti i grupit.`,
    animating: k => `Po mbledh G me vetveten: hapi ${k}…`,
    attackTrying: "Po provoj d = 1, 2, 3, …",
    attackFound: (d, t) => `U gjet: sekreti ishte <span class="big">d = ${d}</span>, pas ${t} provash.`,
    periodCap: (a, N, r) => r ? `f(x) = ${a}ˣ mod ${N} përsëritet çdo <b>r = ${r}</b> hapa (vija me ndërprerje). Ajo periodë e fshehur është ajo që kompjuteri kuantik e gjen menjëherë.` : `${a} ka faktor të përbashkët me ${N}, ndaj s'ka periodë për të gjetur — por gcd jep tashmë një faktor.`,
    stepSeq: (a, N, seq) => `Vargu ${a}⁰, ${a}¹, ${a}² … mod ${N} është <code>${seq.join(", ")}, …</code>`,
    stepMeasure: (m, Q) => `Një matje kuantike kthen <code>${m}</code> nga Q = ${Q}, pra thyesën ${m}/${Q}.`,
    stepCF: (cf) => `Thyesa e vazhduar e saj: <code>[${cf.join("; ")}]</code>.`,
    stepPeriod: (r) => `Konvergjentët e saj japin periodën <code>r = ${r}</code>.`,
    stepFactor: (a, r, half, f) => `Meqë r është çift, gcd(${a}^${r / 2} ∓ 1, N) = gcd(${half} ∓ 1, N) = <code>${f.join(" dhe ")}</code>.`,
    stepWin: (N, f) => `${N} = ${f[0]} × ${f[1]} — çelësi u thye.`,
    stepBad: "Kjo bazë ra në rastin pa fat (a^(r/2) ≡ −1). Një ekzekutim i vërtetë thjesht zgjedh bazë tjetër.",
    latticeCap: (basis, exact, babai, ortho) => {
      const ok = babai.v[0] === exact.v[0] && babai.v[1] === exact.v[1];
      const q = basis === "good" ? "e rregullt" : "e shtrembër";
      return `Me bazën <b>${q}</b> (ortogonaliteti ${ortho.toFixed(2)}), zgjidhësi i shpejtë me rrumbullakim ${ok ? "bie saktë mbi" : "<b>e humbet</b>"} pikën vërtet më të afërt. ${ok ? "E lehtë." : "Të gjesh pikën vërtet më të afërt tani do të thotë kërkim — problemi i vështirë që kompjuteri kuantik nuk e shkurton dot."}`;
    },
    complexityCap: "Blu: sulmi më i mirë klasik (≈2^(n/2)). Rozë: Shor në kompjuter kuantik (≈n³). Në 256 bit shtylla klasike është rreth 10^38 operacione; e Shor-it është disa milionë.",
    classical: "Klasik", shor: "Shor (kuantik)", bits: "madhësia e çelësit (bit)", ops: "operacione (log₁₀)"
  }
};

let lang = "en";
const $ = id => document.getElementById(id);
const T = () => UI[lang];

function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => (el.innerHTML = T()[el.dataset.i18n] ?? el.innerHTML));
  $("lang-toggle").textContent = T().lang;
}

// ---------------- canvas helpers ----------------
function fitCanvas(cv) {
  const ratio = window.devicePixelRatio || 1;
  const cssW = cv.clientWidth || cv.width;
  const cssH = (cv.height / cv.width) * cssW;
  cv.width = Math.round(cssW * ratio);
  cv.height = Math.round(cssH * ratio);
  const ctx = cv.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w: cssW, h: cssH };
}
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

// ================= 1. THE LOCK =================
const C = new Curve(2, 2, 17);
const G = { x: 5, y: 1 };
const P_MOD = 17;
let animTimer = null;

function curveXY(gx, gy, px, py, pad) {
  const x = pad + (px / (P_MOD - 1)) * (gx - 2 * pad);
  const y = gy - pad - (py / (P_MOD - 1)) * (gy - 2 * pad);
  return [x, y];
}

function drawCurve(d, highlightUpTo = null) {
  const cv = $("curve-canvas");
  const { ctx, w, h } = fitCanvas(cv);
  const pad = 30;
  ctx.clearRect(0, 0, w, h);
  // grid
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let i = 0; i < P_MOD; i++) {
    const [gx] = curveXY(w, h, i, 0, pad);
    const [, gy] = curveXY(w, h, 0, i, pad);
    ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, h - pad); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(w - pad, gy); ctx.stroke();
  }
  const pts = C.points().filter(p => p !== INFINITY);
  // all points
  for (const p of pts) {
    const [x, y] = curveXY(w, h, p.x, p.y, pad);
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fillStyle = "rgba(167,139,250,0.45)"; ctx.fill();
  }
  // multiples of G up to highlightUpTo (animation) or up to d
  const upTo = highlightUpTo ?? d;
  const mult = C.scalarMulSteps(upTo, G);
  ctx.strokeStyle = "rgba(56,189,248,0.5)";
  ctx.lineWidth = 1.5;
  let prev = null;
  for (let k = 0; k < mult.length; k++) {
    const m = mult[k];
    if (m === INFINITY) continue;
    const [x, y] = curveXY(w, h, m.x, m.y, pad);
    if (prev) { ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(x, y); ctx.stroke(); }
    prev = [x, y];
  }
  // base G (green)
  const [gx, gy] = curveXY(w, h, G.x, G.y, pad);
  ctx.beginPath(); ctx.arc(gx, gy, 7, 0, 7); ctx.fillStyle = css("--green"); ctx.fill();
  // public key P (glowing pink)
  const P = C.scalarMul(upTo, G);
  if (P !== INFINITY) {
    const [px, py] = curveXY(w, h, P.x, P.y, pad);
    ctx.shadowColor = css("--pink"); ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fillStyle = css("--pink"); ctx.fill();
    ctx.shadowBlur = 0;
  }
  // caption
  if (P === INFINITY) $("curve-caption").innerHTML = T().curveCapInf(upTo);
  else $("curve-caption").innerHTML = T().curveCap(upTo, P);
}

function animateCurve(d) {
  clearInterval(animTimer);
  let k = 1;
  animTimer = setInterval(() => {
    drawCurve(d, k);
    $("curve-caption").innerHTML = T().animating(k);
    if (k >= d) { clearInterval(animTimer); drawCurve(d); }
    k++;
  }, 320);
}

function runAttack() {
  const d = Number($("d-slider").value);
  const P = C.scalarMul(d, G);
  $("attack-result").innerHTML = T().attackTrying;
  const found = C.bruteDiscreteLog(G, P);
  let step = 1;
  const timer = setInterval(() => {
    $("attack-result").innerHTML = `d = ${step}…`;
    if (step >= found.d) {
      clearInterval(timer);
      $("attack-result").innerHTML = T().attackFound(found.d, found.tries);
    }
    step++;
  }, 180);
}

// ================= 2. SHOR'S KEY =================
function coprimes(N) {
  const out = [];
  for (let a = 2; a < N; a++) if (gcd(a, N) === 1) out.push(a);
  return out;
}

function nextPow2(n) { let q = 1; while (q < n) q *= 2; return q; }

function refreshBases() {
  const N = Number($("shor-N").value);
  const sel = $("shor-a");
  const cur = Number(sel.value);
  sel.innerHTML = coprimes(N).map(a => `<option>${a}</option>`).join("");
  const list = coprimes(N);
  // prefer a base whose period is even and leads to real factors (a nicer demo)
  const nice = list.find(a => { const r = findPeriod(a, N); return r && r % 2 === 0 && factor(N, a).note === "ok"; });
  sel.value = list.includes(cur) ? cur : (nice ?? list[0]);
}

function drawPeriod() {
  const N = Number($("shor-N").value);
  const a = Number($("shor-a").value);
  const r = findPeriod(a, N);
  const cv = $("period-canvas");
  const { ctx, w, h } = fitCanvas(cv);
  ctx.clearRect(0, 0, w, h);
  const pad = 30;
  const count = Math.min(2 * (r || 8) + 2, 24);
  const seq = sequence(a, N, count);
  const barW = (w - 2 * pad) / count;
  const maxV = N;
  // axis
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath(); ctx.moveTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
  // period markers
  if (r) {
    ctx.strokeStyle = "rgba(244,114,182,0.6)";
    ctx.setLineDash([5, 4]);
    for (let k = 0; k * r < count; k++) {
      const x = pad + k * r * barW + barW / 2;
      ctx.beginPath(); ctx.moveTo(x, pad - 6); ctx.lineTo(x, h - pad); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // bars
  for (let i = 0; i < count; i++) {
    const bh = (seq[i] / maxV) * (h - 2 * pad);
    const x = pad + i * barW;
    const y = h - pad - bh;
    const inCycle = r ? (i % r) : 0;
    ctx.fillStyle = `hsl(${200 + (inCycle / (r || 1)) * 120}, 70%, 60%)`;
    ctx.fillRect(x + 2, y, barW - 4, bh);
    if (seq[i] === 1) {
      ctx.fillStyle = css("--green");
      ctx.beginPath(); ctx.arc(x + barW / 2, y - 6, 3, 0, 7); ctx.fill();
    }
  }
  $("period-caption").innerHTML = T().periodCap(a, N, r);
  drawShorSteps(N, a, r);
}

function drawShorSteps(N, a, r) {
  const box = $("shor-steps");
  box.innerHTML = "";
  const add = (n, html, win = false) => {
    const d = document.createElement("div");
    d.className = "step" + (win ? " win" : "");
    d.innerHTML = `<span class="n">${n}</span><span>${html}</span>`;
    box.appendChild(d);
  };
  if (!r) { add("!", T().periodCap(a, N, r)); return; }
  const seq = sequence(a, N, Math.min(r, 6));
  add(1, T().stepSeq(a, N, seq));
  const Q = nextPow2(N * N);
  // a measurement near s·Q/r for a random valid s
  const s = Math.max(1, Math.round(r / 2));
  const measured = Math.round((s * Q) / r);
  add(2, T().stepMeasure(measured, Q));
  add(3, T().stepCF(continuedFraction(measured, Q)));
  const rr = recoverPeriod(a, N, measured, Q) || r;
  add(4, T().stepPeriod(rr));
  const res = factor(N, a);
  if (res.factors && res.note === "ok") {
    const half = modpow(a, rr / 2, N);
    add(5, T().stepFactor(a, rr, half, res.factors));
    add("✓", T().stepWin(N, res.factors), true);
  } else {
    add(5, T().stepBad);
  }
}

// ================= 3. THE SHIELD =================
const BASES = {
  good: { b1: [1, 0], b2: [0, 1] },
  bad: { b1: [1, 1], b2: [2, 3] }
};
let target = [2.4, 1.6];
const LAT_RANGE = 5;

function latticeXY(w, h, gx, gy) {
  const unit = Math.min(w, h) / (2 * LAT_RANGE + 2);
  return [w / 2 + gx * unit, h / 2 - gy * unit];
}

function drawLattice() {
  const basis = $("lattice-basis").value;
  const { b1, b2 } = BASES[basis];
  const cv = $("lattice-canvas");
  const { ctx, w, h } = fitCanvas(cv);
  ctx.clearRect(0, 0, w, h);
  // the integer lattice is the same for both bases; draw points of the unit lattice
  const pts = latticePoints([1, 0], [0, 1], LAT_RANGE);
  for (const { v } of pts) {
    const [x, y] = latticeXY(w, h, v[0], v[1]);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fillStyle = "rgba(148,160,196,0.55)"; ctx.fill();
  }
  // basis vectors from origin
  const [ox, oy] = latticeXY(w, h, 0, 0);
  const drawVec = (v, color) => {
    const [x, y] = latticeXY(w, h, v[0], v[1]);
    ctx.strokeStyle = color; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = color; ctx.fill();
  };
  drawVec(b1, css("--sky"));
  drawVec(b2, css("--violet"));
  // exact closest (brute force) and Babai (round-off with this basis)
  const exact = closestVector(b1, b2, target, 8);
  const babai = babaiRound(b1, b2, target);
  // target
  const [tx, ty] = latticeXY(w, h, target[0], target[1]);
  // line to Babai answer
  const [bx, by] = latticeXY(w, h, babai.v[0], babai.v[1]);
  ctx.strokeStyle = css("--amber"); ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx, by); ctx.stroke();
  ctx.setLineDash([]);
  // exact closest (green ring)
  const [ex, ey] = latticeXY(w, h, exact.v[0], exact.v[1]);
  ctx.strokeStyle = css("--green"); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ex, ey, 9, 0, 7); ctx.stroke();
  // target (pink)
  ctx.shadowColor = css("--pink"); ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(tx, ty, 7, 0, 7); ctx.fillStyle = css("--pink"); ctx.fill();
  ctx.shadowBlur = 0;
  $("lattice-caption").innerHTML = T().latticeCap(basis, exact, babai, orthogonality(b1, b2));
}

function latticeDrag(cv, ev) {
  const rect = cv.getBoundingClientRect();
  const w = rect.width, h = rect.height;
  const px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - rect.left;
  const py = (ev.touches ? ev.touches[0].clientY : ev.clientY) - rect.top;
  const unit = Math.min(w, h) / (2 * LAT_RANGE + 2);
  target = [
    Math.max(-LAT_RANGE, Math.min(LAT_RANGE, (px - w / 2) / unit)),
    Math.max(-LAT_RANGE, Math.min(LAT_RANGE, -(py - h / 2) / unit))
  ];
  drawLattice();
}

// ================= 4. THE NUMBERS =================
function drawComplexity() {
  const cv = $("complexity-canvas");
  const { ctx, w, h } = fitCanvas(cv);
  ctx.clearRect(0, 0, w, h);
  const pad = 46;
  const data = complexityCurve();
  const maxLog = Math.max(...data.map(d => d.classical));
  const xs = b => pad + (b / 256) * (w - 2 * pad);
  const ys = l => h - pad - (l / maxLog) * (h - 2 * pad);
  // axes
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.beginPath(); ctx.moveTo(pad, pad - 10); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
  ctx.fillStyle = css("--muted"); ctx.font = "11px system-ui";
  ctx.fillText(T().ops, pad - 38, pad - 14);
  ctx.textAlign = "center";
  ctx.fillText(T().bits, w / 2, h - 10);
  ctx.textAlign = "start";
  // gridlines (powers of 10)
  for (let l = 0; l <= maxLog; l += 10) {
    const y = ys(l);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke();
    ctx.fillStyle = css("--muted"); ctx.fillText("10^" + l, 6, y + 3);
  }
  const line = (key, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
    data.forEach((d, i) => { const x = xs(d.bits), y = ys(d[key]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
    data.forEach(d => { ctx.beginPath(); ctx.arc(xs(d.bits), ys(d[key]), 3, 0, 7); ctx.fillStyle = color; ctx.fill(); });
  };
  line("classical", css("--sky"));
  line("shor", css("--pink"));
  // legend
  ctx.fillStyle = css("--sky"); ctx.fillRect(w - pad - 150, pad - 6, 10, 10);
  ctx.fillStyle = css("--ink"); ctx.fillText(T().classical, w - pad - 134, pad + 3);
  ctx.fillStyle = css("--pink"); ctx.fillRect(w - pad - 150, pad + 10, 10, 10);
  ctx.fillStyle = css("--ink"); ctx.fillText(T().shor, w - pad - 134, pad + 19);
  $("complexity-caption").innerHTML = T().complexityCap;
}

function drawSizes() {
  const cv = $("size-canvas");
  const { ctx, w, h } = fitCanvas(cv);
  ctx.clearRect(0, 0, w, h);
  const pad = 20;
  const barH = 34, gap = 24;
  const maxTx = Math.max(...SCHEMES.map(s => s.tx));
  const colors = [css("--sky"), css("--green"), css("--violet")];
  SCHEMES.forEach((s, i) => {
    const y = pad + i * (barH + gap);
    const bw = (s.tx / maxTx) * (w - 2 * pad - 60);
    ctx.fillStyle = colors[i]; ctx.globalAlpha = s.quantumSafe ? 1 : 0.6;
    ctx.fillRect(pad, y, Math.max(bw, 2), barH);
    ctx.globalAlpha = 1;
    ctx.fillStyle = css("--ink"); ctx.font = "12px system-ui";
    ctx.fillText(`${s.label}`, pad + 4, y - 5);
    ctx.fillText(`${s.tx.toLocaleString("en-US")} B`, pad + Math.max(bw, 2) + 8, y + barH / 2 + 4);
  });
}

// ================= wiring =================
function showTab(name) {
  document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
  document.querySelectorAll(".tab-panel").forEach(p => (p.hidden = p.id !== "tab-" + name));
  if (name === "lock") drawCurve(Number($("d-slider").value));
  if (name === "key") drawPeriod();
  if (name === "shield") drawLattice();
  if (name === "numbers") { drawComplexity(); drawSizes(); }
}

function redrawActive() {
  const active = document.querySelector('.tabs [aria-selected="true"]').dataset.tab;
  showTab(active);
}

function wire() {
  document.querySelector(".tabs").addEventListener("click", e => {
    const b = e.target.closest("button[data-tab]");
    if (b) showTab(b.dataset.tab);
  });
  $("lang-toggle").addEventListener("click", () => {
    lang = lang === "en" ? "sq" : "en";
    applyI18n();
    redrawActive();
  });
  $("d-slider").addEventListener("input", e => { $("d-value").textContent = e.target.value; $("attack-result").innerHTML = ""; drawCurve(Number(e.target.value)); });
  $("d-animate").addEventListener("click", () => animateCurve(Number($("d-slider").value)));
  $("attack-run").addEventListener("click", runAttack);
  $("shor-N").addEventListener("change", () => { refreshBases(); drawPeriod(); });
  $("shor-a").addEventListener("change", drawPeriod);
  $("lattice-basis").addEventListener("change", drawLattice);

  const lc = $("lattice-canvas");
  let dragging = false;
  const start = e => { dragging = true; latticeDrag(lc, e); e.preventDefault(); };
  const move = e => { if (dragging) { latticeDrag(lc, e); e.preventDefault(); } };
  const end = () => { dragging = false; };
  lc.addEventListener("mousedown", start); window.addEventListener("mousemove", move); window.addEventListener("mouseup", end);
  lc.addEventListener("touchstart", start, { passive: false }); lc.addEventListener("touchmove", move, { passive: false }); lc.addEventListener("touchend", end);

  window.addEventListener("resize", () => redrawActive());
}

applyI18n();
refreshBases();
wire();
showTab("lock");
