// Procedural, anatomically modelled brain. No external 3D assets are needed:
// every shape is generated in the browser, so nothing can 404 under a GitHub Pages project path.
//
// Axes: +x = brain's right, +y = up, +z = front (anterior). One unit is roughly 1.9 cm.
//
// The cerebrum is built in three steps (all in the right-hemisphere frame; the left side is mirrored):
//   1. Outline: a smooth union of a "main body" (frontal + parietal + occipital) and a separate, forward-pointing
//      temporal lobe, found by marching rays from the middle of the hemisphere. This gives the real silhouette:
//      blunt frontal pole, tapering occipital pole, temporal pole tucked under the frontal lobe, flat orbital surface.
//   2. Lobes and gyri are labelled from real landmarks (lateral fissure, central sulcus, parieto-occipital sulcus).
//   3. Folds: the major sulci are cut at their real positions, and the smaller folds run the way real gyri run
//      (front-to-back in the frontal and temporal lobes, parallel to the central sulcus beside it).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createNoise3D } from './noise.js';
import { REGIONS, isOverlay } from './data.js';

const CX = 1.25, CY = 0.6, GAP = 0.07;
const ORIGIN = [CX + 0.1, CY, -0.2];

const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

// ---------------------------------------------------------------- outline

// Temporal lobe axis: points forward, slightly down and slightly toward the midline.
const T_A = (() => { const v = new THREE.Vector3(-0.3, -0.14, 1).normalize(); return [v.x, v.y, v.z]; })();
const T_S = (() => { const a = new THREE.Vector3(...T_A); const s = new THREE.Vector3(0, 1, 0).cross(a).normalize(); return [s.x, s.y, s.z]; })();
const T_U = (() => { const a = new THREE.Vector3(...T_A), s = new THREE.Vector3(...T_S); const u = a.clone().cross(s).normalize(); return [u.x, u.y, u.z]; })();

function bodyField(x, y, z) {
  const Z = z / 4.55;
  const wid = 2.65 * (1 - 0.15 * sm(0.3, 1, Z) - 0.22 * sm(0.3, 1, -Z));
  const up = 2.45 * (1 - 0.3 * sm(0.35, 1, Z) - 0.12 * sm(0.5, 1, -Z));
  const dn = 1.55 - 0.8 * sm(0.1, 0.85, Z) - 0.1 * sm(0.4, 1, -Z);
  const X = (x - CX) / wid;
  const Y = y >= CY ? (y - CY) / up : (y - CY) / dn;
  const n = Math.pow(Math.abs(X), 2.1) + Math.pow(Math.abs(Y), 2.3) + Math.pow(Math.abs(Z), 2.2);
  return Math.pow(n, 0.46) - 1;
}

function tempField(x, y, z) {
  const px = x - 2.6, py = y + 0.9, pz = z + 0.4;
  const a = (px * T_A[0] + py * T_A[1] + pz * T_A[2]) / 2.75;
  const s = px * T_S[0] + py * T_S[1] + pz * T_S[2];
  const u = px * T_U[0] + py * T_U[1] + pz * T_U[2];
  const taper = 1 - 0.38 * sm(0.25, 1, a) - 0.1 * sm(0.4, 1, -a);
  const n = Math.pow(Math.abs(s / (1.3 * taper)), 2.2) + Math.pow(Math.abs(u / (0.98 * taper)), 2.4) + Math.pow(Math.abs(a), 2.3);
  return Math.pow(n, 0.43) - 1;
}

export function outlineField(x, y, z) {
  return smin(bodyField(x, y, z), tempField(x, y, z), 0.3);
}

/** Distance along a ray from the hemisphere centre to the outer surface (found by marching in from outside). */
function marchSurface(dx, dy, dz) {
  const f = (t) => outlineField(ORIGIN[0] + dx * t, ORIGIN[1] + dy * t, ORIGIN[2] + dz * t);
  let t = 5.3;
  while (t > 0.05) {
    if (f(t) < 0) {
      let lo = t, hi = t + 0.18;       // lo is inside, hi is outside
      for (let k = 0; k < 7; k++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }
    t -= 0.18;
  }
  return 0.4;
}

// The outline is the same for both hemispheres (before their small left/right differences), so it is marched once.
const outlineCache = new Map();
function outlineDistances(dirs, detail, index) {
  if (outlineCache.has(detail)) return outlineCache.get(detail);
  const n = dirs.length / 3;
  const ts = new Float32Array(n);
  for (let i = 0; i < n; i++) ts[i] = marchSurface(dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
  // Rays that graze the surface can land on a different layer than their neighbours (a cliff in the mesh).
  // Pull such outliers back to the average of their neighbours.
  const adj = vertexAdjacency(index, n, detail);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < n; i++) {
      let sum = 0;
      const s0 = adj.start[i], s1 = adj.start[i + 1];
      for (let k = s0; k < s1; k++) sum += ts[adj.list[k]];
      const mean = sum / (s1 - s0);
      if (Math.abs(ts[i] - mean) > 0.1) ts[i] = mean;
    }
  }
  outlineCache.set(detail, ts);
  return ts;
}

// ---------------------------------------------------------------- landmarks (right-hemisphere frame)

const yS = (z) => -0.12 - 0.24 * z;                // lateral (Sylvian) fissure
const zC = (y) => 0.85 - 0.5 * (y - 0.6);          // central sulcus
const zPO = (y) => -2.9 - 0.1 * (y - 0.6);         // parieto-occipital boundary

function lobeOf(x, y, z) {
  if (z < zPO(y)) return 'occipital';
  const below = y < yS(z);
  if (below && z < 2.5 && !(z > 0.3 && x < 1.25)) return 'temporal';
  return z > zC(y) ? 'frontal' : 'parietal';
}

/** Functional areas painted on the cortex. */
function areaOf(x, y, z, sx) {
  const k = z - zC(y), d = yS(z) - y;
  if (z < -3.55 && y > -0.2 && y < 1.7) return 'visual';
  if (x > 0.5 && d < -0.45) {
    if (k > 0.1 && k < 0.95) return 'motor';
    if (k < -0.1 && k > -0.95) return 'somatosensory';
  }
  if (x > 2.3 && z > -0.9 && z < 0.8 && d > 0.08 && d < 0.6) return 'auditory';
  if (sx < 0 && x > 2.0 && k > 0.95 && k < 1.95 && d < -0.3 && d > -1.3) return 'broca';
  if (sx < 0 && x > 2.2 && z > -2.5 && z < -0.9 && d > -0.5 && d < 0.55) return 'wernicke';
  return null;
}

/** Major gyri painted on the lateral and upper surface. */
function gyrusOf(x, y, z, nx) {
  if (x < 0.55) return null;
  const k = z - zC(y), d = yS(z) - y;
  if (z < zPO(y)) return null;
  const temporal = d > 0.0 && z < 2.5 && !(z > 0.3 && x < 1.25);
  if (temporal) {
    if (nx < 0.2) return null;
    if (d > 0.1 && d < 0.64) return 'g_stg';
    if (d >= 0.64 && d < 1.2) return 'g_mtg';
    if (d >= 1.2 && d < 1.85) return 'g_itg';
    return null;
  }
  if (d > -0.3) return null;
  if (k > 0) {
    if (k > 0.1 && k < 0.95 && d < -0.45) return 'g_pre';
    if (k <= 0.95) return null;
    if (z > 3.9) return null;
    const elev = (Math.atan2((y - CY) / 2.0, Math.max((x - CX) / 2.65, 0.001)) * 180) / Math.PI;
    if (elev >= 74 && y > 1.2) return 'g_sfg';
    if (elev >= 40 && y > 0.8) return 'g_mfg';
    if (x > 1.9 && d < -0.35) return 'g_ifg';
    return null;
  }
  if (k < -0.1 && k > -0.95 && d < -0.45) return 'g_post';
  if (k <= -0.95 && x > 1.7) {
    if (z > -1.9 && d < -0.35 && d > -1.7) return 'g_smg';
    if (z <= -1.9 && z > zPO(y) + 0.05 && d < -0.35 && d > -1.8) return 'g_ang';
  }
  return null;
}

function cleanSphere(detail) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-4);
  return g;
}

// Vertex neighbours in compressed form (start[i]..start[i+1] indexes into list). Same for both hemispheres.
const adjacencyCache = new Map();
function vertexAdjacency(idx, n, detail) {
  if (adjacencyCache.has(detail)) return adjacencyCache.get(detail);
  const sets = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2];
    sets[a].add(b); sets[a].add(c); sets[b].add(a); sets[b].add(c); sets[c].add(a); sets[c].add(b);
  }
  const start = new Uint32Array(n + 1);
  for (let i = 0; i < n; i++) start[i + 1] = start[i] + sets[i].size;
  const list = new Uint32Array(start[n]);
  for (let i = 0; i < n; i++) { let k = start[i]; for (const v of sets[i]) list[k++] = v; }
  const res = { start, list };
  adjacencyCache.set(detail, res);
  return res;
}

// ---------------------------------------------------------------- folds

/** Sulcal grooves cut at their real positions. Returns { deep, shallow } in 0..1. */
function grooves(x, y, z, wob) {
  // `wob` = three smooth noise values that make the grooves meander like real sulci instead of running straight.
  const k = z - zC(y) + 0.22 * wob[0], d = yS(z) - y + 0.16 * wob[1];
  const brk = 0.55 + 0.6 * wob[2];                 // some grooves are interrupted
  const lat = sm(0.45, 1.3, x);
  const zin = (a, b, w = 0.35) => sm(a - w, a + w, z) * (1 - sm(b - w, b + w, z));
  // lateral fissure (deepest)
  const sylv = gauss(d, 0.1) * lat * zin(-2.0, 2.3);
  // central sulcus and its neighbours
  const above = sm(-0.1, 0.5, -d);               // starts above the lateral fissure
  const cent = gauss(k, 0.075) * lat * above;
  const pre = gauss(k - 1.0, 0.065) * lat * sm(0.7, 1.6, -d) * clamp01(brk);
  const post = gauss(k + 1.0, 0.065) * lat * sm(0.7, 1.6, -d) * clamp01(1.1 - brk);
  // temporal sulci
  const sts = gauss(d - 0.66, 0.065) * lat * zin(-2.3, 1.7);
  const its = gauss(d - 1.25, 0.06) * lat * zin(-2.1, 1.0);
  // intraparietal sulcus, parieto-occipital sulcus
  const ips = gauss(y - (1.55 - 0.08 * z), 0.065) * lat * zin(-2.7, -1.0) * sm(-0.6, -1.2, k);
  const po = gauss(z - zPO(y), 0.07) * sm(0.0, 0.9, y);
  // frontal sulci
  const elev = (Math.atan2((y - CY) / 2.0, Math.max((x - CX) / 2.65, 0.001)) * 180) / Math.PI;
  const fr = sm(1.1, 1.7, k) * (1 - sm(3.6, 4.1, z)) * sm(0.2, -0.3, d + 0.2);
  const sfs = gauss(elev - 73, 4.5) * fr * lat * sm(1.0, 1.6, y);
  const ifs = gauss(elev - 40, 4.5) * fr * lat;
  return {
    deep: 0.46 * sylv + 0.26 * cent + 0.22 * po,
    mid: 0.2 * (pre + post + sts) + 0.15 * (its + ips + sfs + ifs),
  };
}

// ---------------------------------------------------------------- hemisphere

/** One cerebral hemisphere, split into four lobe geometries that share vertex data. */
function buildHemisphere(sx, detail) {
  const g = cleanSphere(detail);
  const pos = g.attributes.position;
  const n = pos.count;
  const dirs = new Float32Array(pos.array);
  const A = pos.array;
  // Left and right hemispheres are never exact mirror images: different fold patterns, slightly different
  // outline (frontal and occipital "petalia").
  const nF = createNoise3D(sx > 0 ? 7 : 19), nT = createNoise3D(sx > 0 ? 23 : 41);
  const nP = createNoise3D(sx > 0 ? 59 : 83), nW = createNoise3D(sx > 0 ? 101 : 211);

  // 1. outline (right frame; left is mirrored later)
  const dist = outlineDistances(dirs, detail, g.index.array);
  for (let i = 0; i < n; i++) {
    const dx = dirs[i * 3], dy = dirs[i * 3 + 1], dz = dirs[i * 3 + 2];
    const petal = sx > 0 ? 1 + 0.035 * sm(0.1, 1, dz) : 1 + 0.04 * sm(0.1, 1, -dz);
    const t = dist[i];
    let x = ORIGIN[0] + dx * t, y = ORIGIN[1] + dy * t, z = (ORIGIN[2] + dz * t) * petal;
    // flat medial wall facing the longitudinal fissure, with a softened rim
    const tt = x - GAP;
    x = GAP + 0.5 * (tt + Math.sqrt(tt * tt + 0.1));
    A[i * 3] = x; A[i * 3 + 1] = y; A[i * 3 + 2] = z + sx * 0.1;
  }
  const idx = g.index.array;
  g.computeVertexNormals();                         // smooth normals of the unfolded outline
  const base = new Float32Array(A);                 // unfolded positions, used for labelling
  const nrm0 = new Float32Array(g.attributes.normal.array);

  // 2. folds: displace along the normal and darken the grooves
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
    const k = z - zC(y), d = yS(z) - y;
    const lat = sm(0.45, 1.3, x);

    // Region weights for the direction in which the small folds run.
    const wTe = sm(0.15, 0.6, d) * (z < 2.6 ? 1 : 0) * (1 - sm(0.3, 1.25, 1.25 - x) * (z > 0.3 ? 1 : 0));
    const wFr = sm(0.7, 1.5, k) * (1 - wTe);
    const wPa = Math.max(0, 1 - wTe - wFr);
    // Small-fold fields: stretched along the way gyri run in each region (low frequency along, high across).
    const wx = nW(x * 0.9, y * 0.9, z * 0.9) * 0.4, wy = nW(x * 0.9 + 7, y * 0.9, z * 0.9) * 0.4, wz = nW(x * 0.9, y * 0.9 + 3, z * 0.9 + 5) * 0.4;
    const px = x + wx, py = y + wy, pz = z + wz;
    const fF = nF(px * 1.45, py * 1.45, pz * 0.8) * 0.75 + nF(px * 3.1 + 9, py * 3.1, pz * 1.7) * 0.3;
    const ta = (px * T_A[0] + py * T_A[1] + pz * T_A[2]) * 0.8;
    const ts = (px * T_S[0] + py * T_S[1] + pz * T_S[2]) * 1.5;
    const tu = (px * T_U[0] + py * T_U[1] + pz * T_U[2]) * 1.5;
    const fT = nT(ta, ts, tu) * 0.75 + nT(ta * 2.2 + 5, ts * 2.1, tu * 2.1) * 0.3;
    const fP = nP(px * 1.3, py * 1.3, pz * 1.3) * 0.75 + nP(px * 2.9 + 4, py * 2.9, pz * 2.9) * 0.3;
    const f = wFr * fF + wTe * fT + wPa * fP;
    // The pre- and post-central gyri and the three temporal gyri are broad smooth ridges: keep minor folds out of them.
    const calm = 1 - 0.8 * (gauss(k - 0.5, 0.42) + gauss(k + 0.5, 0.42)) * sm(0.6, 1.4, -d)
      - 0.6 * gauss(d - 0.36, 0.26) * wTe - 0.4 * gauss(d - 0.95, 0.24) * wTe;
    const minorAmp = Math.max(0.15, calm) * (0.45 + 0.55 * lat);
    const crease = (1 - sm(0, 0.15, Math.abs(f))) * minorAmp;
    const gr = grooves(x, y, z, [nW(x * 0.6 + 2, y * 0.6, z * 0.6), nW(x * 0.6, y * 0.6 + 4, z * 0.6), nW(x * 0.5, y * 0.5, z * 0.5 + 8)]);
    const crown = 0.07 * sm(0.12, 0.5, Math.abs(f)) * lat;
    const disp = Math.max(-0.5, -0.15 * crease - gr.deep - gr.mid * 0.8 + crown);
    A[i * 3] = base[i * 3] + nrm0[i * 3] * disp;
    A[i * 3 + 1] = base[i * 3 + 1] + nrm0[i * 3 + 1] * disp;
    A[i * 3 + 2] = base[i * 3 + 2] + nrm0[i * 3 + 2] * disp;
    // Grooves look dark (ambient occlusion), crowns stay light.
    const cav = (1 - sm(0, 0.34, Math.abs(f))) * minorAmp;   // broad cavity shading: gyri look round, sulci look dark
    const ao = 1 - clamp01(0.55 * cav + 0.8 * crease + 1.6 * gr.deep + 2.0 * gr.mid) * 0.74;
    colors[i * 3] = colors[i * 3 + 1] = colors[i * 3 + 2] = ao;
  }

  // Mirror the left hemisphere.
  if (sx < 0) {
    for (let i = 0; i < n; i++) A[i * 3] = -A[i * 3];
    for (let i = 0; i < idx.length; i += 3) { const tmp = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = tmp; }
  }
  g.computeVertexNormals();
  const colorAttr = new THREE.BufferAttribute(colors, 3);
  g.setAttribute('color', colorAttr);

  // Labelling uses the smooth, unfolded outline. Each vertex gets a 0/1 membership per region, which is blurred over
  // the mesh; the shader then cuts each region's colour at the 0.5 contour. That gives smooth boundaries instead of
  // a saw-tooth edge following individual triangles.
  const adj = vertexAdjacency(idx, n, detail);
  const memberships = { lobe: {}, area: {}, gyrus: {} };
  const mark = (kind, name, i) => { (memberships[kind][name] ||= new Float32Array(n))[i] = 1; };
  for (let i = 0; i < n; i++) {
    const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], nx = nrm0[i * 3];
    mark('lobe', lobeOf(x, y, z), i);
    const area = areaOf(x, y, z, sx);
    if (area) mark('area', area, i);
    const gy = gyrusOf(x, y, z, nx);
    if (gy) mark('gyrus', gy, i);
  }
  const blurred = (arr) => {
    let cur = arr;
    for (let it = 0; it < 3; it++) {
      const nxt = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        let sum = 0;
        const s0 = adj.start[i], s1 = adj.start[i + 1];
        for (let k = s0; k < s1; k++) sum += cur[adj.list[k]];
        nxt[i] = 0.4 * cur[i] + 0.6 * (sum / (s1 - s0));
      }
      cur = nxt;
    }
    return cur;
  };
  // Triangles with at least one vertex over 0.5 can show part of the region.
  const trianglesFor = (field) => {
    const out = [];
    for (let i = 0; i < idx.length; i += 3) {
      if (field[idx[i]] >= 0.5 || field[idx[i + 1]] >= 0.5 || field[idx[i + 2]] >= 0.5) out.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    return out;
  };

  // Area and gyrus patches: copies of the surface nudged outward so they sit on top of the lobe meshes.
  const nrm = g.attributes.normal.array;
  const pushedAttr = (amt) => {
    const arr = new Float32Array(A.length);
    for (let i = 0; i < A.length; i++) arr[i] = A[i] + nrm[i] * amt;
    return new THREE.BufferAttribute(arr, 3);
  };
  const areaPos = pushedAttr(0.04), gyrusPos = pushedAttr(0.03);
  const makeGeo = (field, posAttr) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', posAttr);
    geo.setAttribute('normal', g.attributes.normal);
    geo.setAttribute('color', colorAttr);
    geo.setAttribute('cls', new THREE.BufferAttribute(field, 1));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(trianglesFor(field)), 1));
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    return geo;
  };
  const patches = {};
  for (const [name, arr] of Object.entries(memberships.area)) patches[name] = makeGeo(blurred(arr), areaPos);
  for (const [name, arr] of Object.entries(memberships.gyrus)) patches[name] = makeGeo(blurred(arr), gyrusPos);
  const lobes = {};
  for (const [name, arr] of Object.entries(memberships.lobe)) lobes[name] = makeGeo(blurred(arr), g.attributes.position);
  return { lobes, patches };
}

function buildCerebellum(detail) {
  const g = cleanSphere(Math.max(24, Math.round(detail * 0.8)));
  const pos = g.attributes.position;
  const A = pos.array;
  const noise = createNoise3D(31);
  const R = { x: 2.2, y: 0.95, z: 1.6 };
  const center = [0, -1.7, -2.75];
  for (let i = 0; i < pos.count; i++) {
    const dx = A[i * 3], dy = A[i * 3 + 1], dz = A[i * 3 + 2];
    // Slightly flattened top and a tapered lower edge.
    const yScale = dy > 0 ? 0.85 : 1;
    let x = dx * R.x, y = dy * R.y * yScale, z = dz * R.z;
    let nx = dx / R.x, ny = dy / (R.y * yScale), nz = dz / R.z;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    // Fine horizontal folds (folia).
    const phase = y * 15 + 2.2 * noise(dx * 1.3, dy * 1.3, dz * 1.3) + x * x * 0.18;
    const c = 1 - Math.abs(Math.sin(phase));
    const disp = -0.085 * sm(0.5, 1, c) + 0.02 * noise(dx * 6, dy * 6, dz * 6);
    A[i * 3] = center[0] + x + nx * disp;
    A[i * 3 + 1] = center[1] + y + ny * disp;
    A[i * 3 + 2] = center[2] + z + nz * disp;
  }
  g.computeVertexNormals();
  return g;
}

/** Tube with a varying radius along a curve, closed at both ends. */
function taperedTube(curve, radiusAt, segs = 72, radial = 28, widthAt = () => 1, widthOnNormal = false) {
  const frames = curve.computeFrenetFrames(segs, false);
  const P = [];
  const I = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i], B = frames.binormals[i];
    const r = radiusAt(t);
    const w = widthAt(t);
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const c = Math.cos(a) * (widthOnNormal ? w : 1), s = Math.sin(a) * (widthOnNormal ? 1 : w);
      P.push(p.x + r * (c * N.x + s * B.x), p.y + r * (c * N.y + s * B.y), p.z + r * (c * N.z + s * B.z));
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j, b = i * radial + ((j + 1) % radial);
      const c = (i + 1) * radial + j, d = (i + 1) * radial + ((j + 1) % radial);
      I.push(a, b, d, a, d, c);
    }
  }
  const addCap = (t, flip) => {
    const p = curve.getPointAt(t);
    const ci = P.length / 3;
    P.push(p.x, p.y, p.z);
    const base = t === 0 ? 0 : segs * radial;
    for (let j = 0; j < radial; j++) {
      const a = base + j, b = base + ((j + 1) % radial);
      if (flip) I.push(ci, b, a); else I.push(ci, a, b);
    }
  };
  addCap(1, false);
  addCap(0, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

/** Draw only where the per-vertex `cls` value (interpolated across each triangle) is at least 0.5. */
function cutAtContour(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float cls;\nvarying float vCls;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCls = cls;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vCls;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vCls < 0.5) discard;');
  };
}

function makeMaterial(color) {
  return new THREE.MeshPhysicalMaterial({
    color,
    vertexColors: true,
    roughness: 0.56,
    metalness: 0,
    clearcoat: 0.22,
    clearcoatRoughness: 0.55,
    emissive: color,
    emissiveIntensity: 0,
  });
}

/**
 * Builds the whole model.
 * Returns { root, regionMeshes, materials, anchors } where anchors[id] = { pos, normal } for the right side
 * (mirror x for the left side).
 */
export function buildBrain({ detail = 56 } = {}) {
  const root = new THREE.Group();
  const regionMeshes = {};
  const materials = {};
  for (const r of REGIONS) {
    materials[r.id] = makeMaterial(r.color);
    if (isOverlay(r)) {
      const f = r.group === 'area' ? -2 : -1;
      materials[r.id].polygonOffset = true;
      materials[r.id].polygonOffsetFactor = f;
      materials[r.id].polygonOffsetUnits = f;
    }
    regionMeshes[r.id] = [];
    if (r.group === 'cortex' || isOverlay(r)) cutAtContour(materials[r.id]);
  }
  const add = (id, mesh, side) => {
    const gg = mesh.geometry;
    if (!gg.attributes.color) {
      const cnt = gg.attributes.position.count;
      gg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cnt * 3).fill(1), 3));
    }
    mesh.userData.region = id;
    mesh.userData.side = side;
    root.add(mesh);
    regionMeshes[id].push(mesh);
    return mesh;
  };

  // Cerebral cortex
  for (const sx of [1, -1]) {
    const { lobes, patches } = buildHemisphere(sx, detail);
    for (const [id, geo] of Object.entries(lobes)) add(id, new THREE.Mesh(geo, materials[id]), sx);
    for (const [id, geo] of Object.entries(patches)) add(id, new THREE.Mesh(geo, materials[id]), sx);
  }

  // Cerebellum
  add('cerebellum', new THREE.Mesh(buildCerebellum(detail), materials.cerebellum), 0);

  // Brainstem with a pons bulge, tapering into the spinal cord.
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.1, -0.1),
    new THREE.Vector3(0, -0.9, -0.3),
    new THREE.Vector3(0, -1.8, -0.55),
    new THREE.Vector3(0, -2.8, -0.8),
    new THREE.Vector3(0, -3.9, -1.05),
  ]);
  const stemKeys = [[0, 0.58], [0.12, 0.62], [0.3, 0.84], [0.45, 0.76], [0.62, 0.52], [0.8, 0.38], [1, 0.3]];
  const stemRadius = (t) => {
    for (let i = 1; i < stemKeys.length; i++) {
      if (t <= stemKeys[i][0]) {
        const [t0, r0] = stemKeys[i - 1], [t1, r1] = stemKeys[i];
        const u = sm(0, 1, (t - t0) / (t1 - t0));
        return r0 + (r1 - r0) * u;
      }
    }
    return 0.3;
  };
  add('brainstem', new THREE.Mesh(taperedTube(stemCurve, stemRadius, 80, 32), materials.brainstem), 0);

  // Paired deep structures (right-hand geometry, mirrored with a negative x scale).
  const hippoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.85, -1.18, 0.75),
    new THREE.Vector3(1.95, -1.12, 0.15),
    new THREE.Vector3(1.9, -0.95, -0.55),
    new THREE.Vector3(1.7, -0.55, -1.2),
    new THREE.Vector3(1.35, 0.0, -1.75),
    new THREE.Vector3(0.95, 0.55, -2.0),
  ], false, 'centripetal');
  const hippoGeo = taperedTube(hippoCurve, (t) => (0.27 - 0.12 * t) * (1 + 0.1 * Math.sin(t * 34) * (1 - 0.5 * t)), 90, 24);
  const thalGeo = new THREE.SphereGeometry(1, 44, 30);
  const amyGeo = new THREE.SphereGeometry(1, 36, 24);
  for (const sx of [1, -1]) {
    const h = add('hippocampus', new THREE.Mesh(hippoGeo, materials.hippocampus), sx);
    h.scale.x = sx;
    const t = add('thalamus', new THREE.Mesh(thalGeo, materials.thalamus), sx);
    t.position.set(sx * 0.62, 0.32, -0.3);
    t.scale.set(0.52 * sx, 0.5, 0.85);
    t.rotation.y = sx * -0.18;
    const a = add('amygdala', new THREE.Mesh(amyGeo, materials.amygdala), sx);
    a.position.set(sx * 1.8, -1.08, 1.2);
    a.scale.set(0.32 * sx, 0.3, 0.34);
  }

  // Hypothalamus (paired), basal ganglia (putamen + caudate, paired) and corpus callosum (midline arch).
  const caudateCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.0, 0.95, 1.1), new THREE.Vector3(1.25, 1.3, 0.5), new THREE.Vector3(1.35, 1.2, -0.4),
    new THREE.Vector3(1.2, 0.8, -1.2), new THREE.Vector3(0.95, 0.2, -1.7),
  ], false, 'centripetal');
  const caudateGeo = taperedTube(caudateCurve, (t) => 0.3 - 0.21 * t, 60, 20);
  for (const sx of [1, -1]) {
    const hy = add('hypothalamus', new THREE.Mesh(amyGeo, materials.hypothalamus), sx);
    hy.position.set(sx * 0.28, -0.58, 0.4);
    hy.scale.set(0.28 * sx, 0.24, 0.36);
    const pu = add('basal', new THREE.Mesh(thalGeo, materials.basal), sx);
    pu.position.set(sx * 1.95, 0.1, 0.35);
    pu.scale.set(0.42 * sx, 0.68, 1.0);
    const ca = add('basal', new THREE.Mesh(caudateGeo, materials.basal), sx);
    ca.scale.x = sx;
  }
  const callosumCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.95, 2.1), new THREE.Vector3(0, 1.55, 1.5), new THREE.Vector3(0, 1.95, 0.4),
    new THREE.Vector3(0, 1.9, -0.8), new THREE.Vector3(0, 1.5, -1.8), new THREE.Vector3(0, 0.95, -2.3),
  ]);
  const callosumGeo = taperedTube(
    callosumCurve,
    (t) => 0.15 + 0.1 * Math.pow(Math.abs(2 * t - 1), 4),
    70, 24,
    (t) => 4.5 + 3.5 * Math.sqrt(Math.sin(Math.PI * t)),
    true,   // wide sideways (x), thin top to bottom, like the real band of fibres
  );
  add('callosum', new THREE.Mesh(callosumGeo, materials.callosum), 0);

  // ---- Pineal gland: a small pine-cone on the midline, behind the thalami, tip pointing back and down.
  const pinealCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.3, -1.08), new THREE.Vector3(0, 0.05, -1.55)]);
  const pinealGeo = taperedTube(pinealCurve, (t) => 0.02 + 0.2 * Math.pow(Math.max(0, 1 - t * t * 0.9 - t * 0.3), 0.6), 30, 22);
  add('pineal', new THREE.Mesh(pinealGeo, materials.pineal), 0);

  // ---- Inner-surface gyri as 3D bands (paired, right-hand geometry mirrored).
  const tracks = {};
  const cingCtrl = [[0.45, 0.95, 2.25], [0.45, 1.75, 1.75], [0.45, 2.3, 0.55], [0.45, 2.3, -0.8], [0.45, 1.95, -1.85], [0.45, 1.35, -2.45]];
  const cingGeo = taperedTube(new THREE.CatmullRomCurve3(cingCtrl.map((p) => new THREE.Vector3(...p))), (t) => 0.16 + 0.04 * Math.sin(Math.PI * t), 70, 22, () => 1.5);
  const paraCtrl = [[1.55, -1.45, 1.0], [1.62, -1.38, 0.3], [1.6, -1.22, -0.45], [1.45, -0.95, -1.15], [1.2, -0.55, -1.7]];
  const paraGeo = taperedTube(new THREE.CatmullRomCurve3(paraCtrl.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), (t) => 0.2 - 0.06 * t, 60, 20);
  for (const sx of [1, -1]) {
    add('g_cing', new THREE.Mesh(cingGeo, materials.g_cing), sx).scale.x = sx;
    add('g_para', new THREE.Mesh(paraGeo, materials.g_para), sx).scale.x = sx;
  }

  // ---- Sensory pathway structures (right-hand geometry mirrored with a negative x scale).
  const V3 = (p) => new THREE.Vector3(...p);
  const curveOf = (ctrl, type = 'centripetal') => new THREE.CatmullRomCurve3(ctrl.map(V3), false, type);
  const blob = (id, pos, scl, rot = [0, 0, 0], midline = false) => {
    const geo = new THREE.SphereGeometry(1, 28, 20);
    for (const sx of midline ? [0] : [1, -1]) {
      const m = add(id, new THREE.Mesh(geo, materials[id]), sx);
      m.position.set(midline ? pos[0] : sx * pos[0], pos[1], pos[2]);
      m.scale.set(midline ? scl[0] : sx * scl[0], scl[1], scl[2]);
      m.rotation.set(rot[0], sx * rot[1], sx * rot[2]);
    }
  };

  // Optic nerve: eye -> chiasma. Optic tract: chiasma -> lateral geniculate nucleus.
  tracks.opticnerve = [[1.5, -0.6, 5.3], [1.4, -0.55, 4.6], [1.2, -0.45, 3.7], [0.9, -0.55, 2.8], [0.5, -0.85, 1.9], [0.15, -1.0, 1.18]];
  tracks.optictract = [[0.2, -1.07, 0.98], [0.75, -1.15, 0.4], [1.05, -0.8, -0.2], [1.08, -0.3, -0.65], [1.0, -0.02, -0.8]];
  tracks.olfactory = [[0.5, 0.02, 3.5], [0.58, -0.12, 3.0], [0.85, -0.4, 2.4], [1.1, -0.58, 2.0], [1.3, -0.68, 1.8]];
  const nerveGeo = taperedTube(curveOf(tracks.opticnerve), () => 0.11, 90, 18);
  const tractGeo = taperedTube(curveOf(tracks.optictract), (t) => 0.14 - 0.03 * t, 60, 18);
  const olfGeo = taperedTube(curveOf(tracks.olfactory), (t) => 0.095 + 0.125 * (1 - sm(0.06, 0.24, t)), 60, 20, (t) => 1 + 0.4 * sm(0.3, 0.8, t));
  for (const sx of [1, -1]) {
    add('opticnerve', new THREE.Mesh(nerveGeo, materials.opticnerve), sx).scale.x = sx;
    add('optictract', new THREE.Mesh(tractGeo, materials.optictract), sx).scale.x = sx;
    add('olfactory', new THREE.Mesh(olfGeo, materials.olfactory), sx).scale.x = sx;
  }
  blob('chiasma', [0, -1.05, 1.1], [0.42, 0.09, 0.22], [0, 0, 0], true);
  blob('lgn', [1.0, 0.0, -0.82], [0.24, 0.17, 0.27], [0, 0.35, 0]);
  blob('mgn', [0.62, -0.12, -1.1], [0.17, 0.15, 0.2], [0, 0.2, 0]);
  blob('piriform', [1.6, -0.95, 1.7], [0.3, 0.17, 0.28], [0, 0.3, 0]);
  blob('cochlear', [0.55, -2.1, -0.85], [0.22, 0.18, 0.22]);
  blob('olive', [0.35, -1.8, -0.35], [0.17, 0.15, 0.17]);
  blob('ic', [0.3, -0.6, -0.9], [0.22, 0.2, 0.2]);

  root.updateMatrixWorld(true);

  // Anchors: points on (or in) each region used for labels and signal pathways.
  const ray = new THREE.Raycaster();
  // Casts a ray through `origin` along `dirWorld` at one region's meshes. Left-side results are
  // mirrored to +x so every anchor is stored for the right side.
  const surfaceAnchor = (id, origin, dirWorld, side = 1) => {
    const d = dirWorld.clone().normalize();
    ray.set(origin.clone().addScaledVector(d, 25), d.clone().negate());
    const targets = regionMeshes[id].filter((m) => m.userData.side === side || m.userData.side === 0);
    const hit = ray.intersectObjects(targets, false)[0];
    let pos, nrm;
    if (!hit) { pos = origin.clone(); nrm = d.clone(); }
    else { nrm = hit.face.normal.clone().normalize(); pos = hit.point.clone().addScaledVector(nrm, 0.05); }
    if (side < 0) { pos.x *= -1; nrm.x *= -1; }
    return { pos, normal: nrm };
  };
  // Label point for a patch of cortex: a gyral crown (not the bottom of a groove) near the middle of the patch,
  // with a smoothed normal so labels face the camera sensibly. `minX` keeps lobes' labels on their outer side.
  const crownAnchor = (mesh, minX = -Infinity, lift = 0.05, minNx = -2) => {
    const g = mesh.geometry, pa = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color, ix = g.index.array;
    const cl = g.attributes.cls;
    const seen = new Set(), ids = [];
    for (let i = 0; i < ix.length; i++) { const id = ix[i]; if (!seen.has(id)) { seen.add(id); if (pa.getX(id) > minX && na.getX(id) > minNx && (!cl || cl.getX(id) >= 0.5)) ids.push(id); } }
    if (!ids.length) for (const id of seen) ids.push(id);
    if (!ids.length) return { pos: new THREE.Vector3(2.2, 1.2, 0), normal: new THREE.Vector3(1, 0.3, 0).normalize() };
    const cen = new THREE.Vector3(), v = new THREE.Vector3();
    for (const id of ids) cen.add(v.fromBufferAttribute(pa, id));
    cen.divideScalar(ids.length);
    let best = -1, bd = Infinity;
    for (const pass of [0.93, 0]) {
      for (const id of ids) {
        if (ca.getX(id) < pass) continue;
        const dd = v.fromBufferAttribute(pa, id).distanceToSquared(cen);
        if (dd < bd) { bd = dd; best = id; }
      }
      if (best >= 0) break;
    }
    const pos = new THREE.Vector3().fromBufferAttribute(pa, best);
    const nrm = new THREE.Vector3();
    for (const id of ids) {
      if (v.fromBufferAttribute(pa, id).distanceToSquared(pos) < 0.6) nrm.add(new THREE.Vector3().fromBufferAttribute(na, id));
    }
    if (nrm.lengthSq() < 1e-6) nrm.fromBufferAttribute(na, best);
    nrm.normalize();
    pos.addScaledVector(nrm, lift);
    return { pos, normal: nrm };
  };

  const anchors = {};
  // Lobes: label point on the outer (lateral/upper) side of the right hemisphere.
  const LOBE_MIN_X = { frontal: 1.8, parietal: 1.2, temporal: 2.4, occipital: 1.2 };
  const LOBE_MIN_NX = { frontal: 0.45, temporal: 0.6, occipital: 0.4 };
  for (const r of REGIONS) {
    if (r.group !== 'cortex') continue;
    const mesh = regionMeshes[r.id].find((m) => m.userData.side === 1);
    anchors[r.id] = crownAnchor(mesh, LOBE_MIN_X[r.id] ?? 1.2, 0.05, LOBE_MIN_NX[r.id] ?? -2);
  }
  anchors.cerebellum = surfaceAnchor('cerebellum', new THREE.Vector3(0, -1.7, -2.75), new THREE.Vector3(1, -0.15, -0.55));
  anchors.brainstem = surfaceAnchor('brainstem', new THREE.Vector3(0, -2.2, -0.65), new THREE.Vector3(1, 0, 0.15));
  for (const r of REGIONS) {
    if (!isOverlay(r)) continue;
    const side = r.sides ? r.sides[0] : 1;
    const mesh = regionMeshes[r.id].find((m) => m.userData.side === side);
    const a = crownAnchor(mesh, -Infinity, 0.04);
    if (side < 0) { a.pos.x *= -1; a.normal.x *= -1; }
    anchors[r.id] = a;
  }
  // Deep structures: centre points.
  anchors.hypothalamus = { pos: new THREE.Vector3(0.28, -0.58, 0.4), normal: null };
  anchors.basal = { pos: new THREE.Vector3(1.95, 0.1, 0.35), normal: null };
  anchors.callosum = { pos: new THREE.Vector3(0.5, 1.95, 0.0), normal: null };
  anchors.hippocampus = { pos: new THREE.Vector3(1.9, -0.95, -0.55), normal: null };
  anchors.amygdala = { pos: new THREE.Vector3(1.8, -1.08, 1.2), normal: null };
  anchors.thalamus = { pos: new THREE.Vector3(0.62, 0.32, -0.3), normal: null };
  // New deep structures and inner-surface gyri: centre points (right side), plus 'track' control points for nerves and tracts.
  const mid = (ctrl, t) => curveOf(ctrl).getPointAt(t);
  anchors.pineal = { pos: new THREE.Vector3(0, 0.2, -1.3), normal: null };
  anchors.chiasma = { pos: new THREE.Vector3(0, -1.05, 1.1), normal: null };
  anchors.lgn = { pos: new THREE.Vector3(1.0, 0.0, -0.82), normal: null };
  anchors.mgn = { pos: new THREE.Vector3(0.62, -0.12, -1.1), normal: null };
  anchors.piriform = { pos: new THREE.Vector3(1.6, -0.95, 1.7), normal: null };
  anchors.cochlear = { pos: new THREE.Vector3(0.55, -2.1, -0.85), normal: null };
  anchors.olive = { pos: new THREE.Vector3(0.35, -1.8, -0.35), normal: null };
  anchors.ic = { pos: new THREE.Vector3(0.3, -0.6, -0.9), normal: null };
  anchors.opticnerve = { pos: mid(tracks.opticnerve, 0.55), normal: null };
  anchors.optictract = { pos: mid(tracks.optictract, 0.5), normal: null };
  anchors.olfactory = { pos: mid(tracks.olfactory, 0.06), normal: null };
  anchors.g_cing = { pos: new THREE.Vector3(0.45, 2.3, 0.0), normal: null };
  anchors.g_para = { pos: new THREE.Vector3(1.6, -1.25, -0.4), normal: null };
  // Tracks: nerve and tract paths follow these right-side points (mirror x for the left).
  anchors.opticnerve.track = tracks.opticnerve.map(V3);
  anchors.optictract.track = tracks.optictract.map(V3);
  anchors.olfactory.track = tracks.olfactory.map(V3);
  // Pathway ends for midline structures sit inside the structure rather than on its skin.
  anchors.brainstem.inner = new THREE.Vector3(0, -1.3, -0.45);
  anchors.cerebellum.inner = new THREE.Vector3(0.9, -1.7, -2.75);
  for (const r of REGIONS) if (r.group === 'cortex' || isOverlay(r)) anchors[r.id].inner = anchors[r.id].pos.clone();

  return { root, regionMeshes, materials, anchors };
}
