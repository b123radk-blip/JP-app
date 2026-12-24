// Flat poster shapes for 乗り物: the yellow sky, bridge, water, the serious cat in a red scarf and everything it rides.
// All geometry in unit space (u = 1): x right, y up, the wheels or the keel at y = 0.
import * as THREE from 'three';

export const C = { sky: 0xffc93c, ink: 0x27304f, red: 0xe23b3b, teal: 0x17917f, blue: 0x2a6db5, sea: 0x1f5f99, cream: 0xfff5dc, brown: 0x8a4632, green: 0x5a8f3c };
const V = (x, y) => new THREE.Vector2(x, y);
const shape = (pts) => new THREE.Shape(pts.map((p) => V(...p)));
export const circ = (r, x = 0, y = 0, sx = 1, sy = 1, n = 28) => new THREE.CircleGeometry(r, n).scale(sx, sy, 1).translate(x, y, 0);
export function rr(w, h, r, x = 0, y = 0) {                   // rounded rectangle, middle at (x, y)
  const s = new THREE.Shape(), a = w / 2, b = h / 2, k = Math.min(r, a, b);
  s.moveTo(-a + k, -b); s.lineTo(a - k, -b); s.quadraticCurveTo(a, -b, a, -b + k); s.lineTo(a, b - k); s.quadraticCurveTo(a, b, a - k, b); s.lineTo(-a + k, b); s.quadraticCurveTo(-a, b, -a, b - k); s.lineTo(-a, -b + k); s.quadraticCurveTo(-a, -b, -a + k, -b);
  return new THREE.ShapeGeometry(s, 5).translate(x, y, 0);
}
export const poly = (pts) => new THREE.ShapeGeometry(shape(pts), 8);
export function smooth(pts) {                                 // a closed smooth outline through the points
  const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru([...pts.slice(1), pts[0]].map((p) => V(...p))); return new THREE.ShapeGeometry(s, 8);
}
export function line(pts, w) {                                // a stroke with round ends and joints
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    out.push(circ(w / 2, ...pts[i], 1, 1, 10));
    if (i) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; out.push(new THREE.PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), w).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0)); }
  }
  return out;
}
// layers [geometry | [geometries], colour] painted back to front -> one mesh
export function paint(u, layers, name) {
  const pos = [], col = [], c = new THREE.Color();
  layers.forEach(([geo, color], i) => {
    c.setHex(color);
    for (const g0 of [geo].flat()) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position; for (let k = 0; k < p.count; k++) { pos.push(p.getX(k) * u, p.getY(k) * u, (i * 0.00012) * u); col.push(c.r, c.g, c.b); } }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = name; return m;
}
// the rider: sits with its seat at (x, y), facing right; serious: heavy flat lids and a straight mouth
export function cat(x, y, s = 1, legs = true) {
  const P = (a, b) => [x + a * s, y + b * s], k = C.ink;
  const L = [
    [line([P(-0.022, 0.012), P(-0.05, 0.02), P(-0.056, 0.048), P(-0.046, 0.062)], 0.011 * s), k],
    [smooth([P(-0.026, 0), P(0.018, 0), P(0.022, 0.03), P(0.012, 0.055), P(-0.012, 0.055), P(-0.028, 0.028)]), k],
  ];
  if (legs) L.push([line([P(0, 0.008), P(0.026, 0.006), P(0.03, -0.012)], 0.014 * s), k]);
  L.push(
    [line([P(0.006, 0.042), P(0.024, 0.026), P(0.038, 0.03)], 0.011 * s), k],
    [circ(0.033 * s, ...P(0.006, 0.084), 1.08, 0.95), k],
    [poly([P(-0.027, 0.092), P(-0.025, 0.134), P(0, 0.113)]), k], [poly([P(0.01, 0.114), P(0.037, 0.132), P(0.038, 0.094)]), k],
    [circ(0.0125 * s, ...P(0.03, 0.074), 1.2, 0.9), C.cream], [circ(0.004 * s, ...P(0.043, 0.078)), C.red],
    [circ(0.0085 * s, ...P(0.02, 0.091)), C.cream], [circ(0.0042 * s, ...P(0.023, 0.09)), k], [line([P(0.009, 0.0965), P(0.032, 0.0965)], 0.006 * s), k], [line([P(0.031, 0.069), P(0.04, 0.069)], 0.0028 * s), k],
    [line([P(-0.018, 0.056), P(0.022, 0.054)], 0.015 * s), C.red], [smooth([P(-0.018, 0.063), P(-0.045, 0.06), P(-0.07, 0.066), P(-0.066, 0.046), P(-0.042, 0.05), P(-0.018, 0.048)]), C.red],
  );
  return L;
}
// each vehicle: { w: its length, layers, wheels: [[x, y, r]] }
export function fleet() {
  const { ink, red, teal, blue, cream, brown, green } = C;
  return {
    scooter: { w: 0.16, wheels: [[-0.052, 0.024, 0.024], [0.06, 0.024, 0.024]], layers: [
      [rr(0.12, 0.014, 0.007, -0.002, 0.034), teal], [line([[0.06, 0.024], [0.042, 0.135]], 0.011), teal], [line([[0.024, 0.14], [0.054, 0.134]], 0.012), ink],
      [line([[-0.008, 0.075], [0.004, 0.044]], 0.014), ink], ...cat(-0.01, 0.072, 1, false), [line([[0.008, 0.11], [0.036, 0.135]], 0.011), ink]] },
    tricycle: { w: 0.18, wheels: [[-0.052, 0.03, 0.03], [0.062, 0.044, 0.044], [-0.028, 0.03, 0.03]], layers: [
      [line([[-0.052, 0.03], [0, 0.055], [0.047, 0.07], [0.062, 0.044]], 0.012), red], [line([[0.047, 0.07], [0.04, 0.125], [0.02, 0.125]], 0.009), red], [rr(0.05, 0.012, 0.006, -0.015, 0.072), red], [rr(0.035, 0.032, 0.008, -0.058, 0.07), blue],
      ...cat(-0.014, 0.077), [line([[0.006, 0.108], [0.03, 0.124]], 0.011), ink]] },
    cart: { w: 0.33, wheels: [[-0.09, 0.046, 0.046]], layers: [
      [line([[-0.05, 0.072], [0.075, 0.09]], 0.008), ink], ...cat(-0.083, 0.094),
      [smooth([[-0.155, 0.11], [-0.148, 0.062], [-0.09, 0.052], [-0.038, 0.066], [-0.03, 0.108], [-0.09, 0.1]]), green], [line([[-0.155, 0.11], [-0.03, 0.108]], 0.009), cream],
      [smooth([[0.04, 0.1], [0.06, 0.128], [0.11, 0.128], [0.135, 0.158], [0.14, 0.11], [0.115, 0.075], [0.06, 0.07]]), brown],
      [smooth([[0.108, 0.12], [0.128, 0.175], [0.148, 0.19], [0.182, 0.158], [0.182, 0.14], [0.152, 0.148], [0.14, 0.11]]), brown], [poly([[0.135, 0.18], [0.14, 0.212], [0.155, 0.186]]), brown],
      [line([[0.128, 0.19], [0.105, 0.155], [0.1, 0.128]], 0.016), ink], [smooth([[0.044, 0.108], [0.02, 0.1], [0.006, 0.055], [0.03, 0.07], [0.048, 0.09]]), ink], [circ(0.005, 0.155, 0.167), cream], [circ(0.003, 0.156, 0.167), ink], [line([[0.182, 0.148], [0.04, 0.12], [-0.035, 0.125]], 0.004), ink]] },
    car: { w: 0.23, wheels: [[-0.06, 0.031, 0.031], [0.064, 0.031, 0.031]], layers: [
      ...cat(-0.022, 0.075, 1.05, false), [line([[0.035, 0.092], [0.052, 0.145]], 0.007), ink],
      [smooth([[-0.108, 0.04], [-0.104, 0.08], [-0.07, 0.098], [0.03, 0.098], [0.085, 0.085], [0.112, 0.062], [0.108, 0.032], [0.02, 0.026], [-0.06, 0.028]]), teal],
      [line([[-0.09, 0.07], [0.088, 0.07]], 0.006), cream], [circ(0.012, 0.1, 0.062), cream], [circ(0.033, -0.06, 0.038), ink], [circ(0.033, 0.064, 0.038), ink]] },
    bus: { w: 0.3, wheels: [[-0.085, 0.031, 0.031], [0.088, 0.031, 0.031]], layers: [
      ...cat(-0.04, 0.172, 1.05, false), [rr(0.28, 0.15, 0.03, 0, 0.105), red], [rr(0.265, 0.008, 0.004, 0, 0.107), cream], [line([[-0.13, 0.2], [0.13, 0.2]], 0.007), ink], ...[-0.13, -0.085, 0.045, 0.09, 0.13].map((x) => [line([[x, 0.178], [x, 0.2]], 0.006), ink]),
      ...[-0.103, -0.052, -0.001, 0.05].flatMap((x) => [[rr(0.04, 0.038, 0.007, x, 0.137), cream], [rr(0.04, 0.034, 0.007, x, 0.077), cream]]), [rr(0.036, 0.085, 0.008, 0.11, 0.095), ink], [circ(0.009, 0.133, 0.055), C.sky],
      [circ(0.035, -0.085, 0.034), ink], [circ(0.035, 0.088, 0.034), ink]] },
    unicycle: { w: 0.11, wheels: [[0, 0.046, 0.046]], layers: [
      [line([[0, 0.046], [0, 0.122]], 0.009), ink], [rr(0.05, 0.014, 0.007, 0, 0.126), red], ...cat(0, 0.132, 1, false)] },
    roller: { w: 0.28, wheels: [[0.072, 0.062, 0.062], [-0.078, 0.042, 0.042]], layers: [
      ...cat(-0.082, 0.112, 1.05, false), [line([[-0.03, 0.14], [-0.045, 0.116]], 0.007), ink],
      [rr(0.19, 0.055, 0.018, -0.045, 0.088), green], [rr(0.085, 0.06, 0.028, 0.02, 0.118), green], [rr(0.026, 0.09, 0.005, 0.038, 0.175), ink], [rr(0.042, 0.016, 0.006, 0.038, 0.222), red],
      [line([[0.03, 0.12], [0.072, 0.062]], 0.02), ink]] },
    snail: { w: 0.21, wheels: [], layers: [
      [smooth([[-0.11, 0.004], [-0.05, 0], [0.07, 0], [0.098, 0.02], [0.105, 0.064], [0.08, 0.072], [0.062, 0.034], [0, 0.028], [-0.06, 0.02]]), 0x8fae45],
      [line([[0.085, 0.064], [0.08, 0.11]], 0.008), 0x8fae45], [line([[0.098, 0.062], [0.114, 0.104]], 0.008), 0x8fae45], [circ(0.009, 0.08, 0.112), cream], [circ(0.009, 0.115, 0.107), cream], [circ(0.0045, 0.083, 0.112), ink], [circ(0.0045, 0.118, 0.107), ink],
      [circ(0.064, -0.024, 0.078), brown], [circ(0.048, -0.018, 0.074), 0xd9863a], [circ(0.033, -0.022, 0.07), brown], [circ(0.019, -0.016, 0.068), 0xd9863a], [circ(0.008, -0.018, 0.066), brown],
      ...cat(-0.028, 0.14)] },
  };
}
export function wheelGeometry() {                             // radius 1
  const L = [[circ(1, 0, 0, 1, 1, 36), C.ink], [circ(0.7), C.cream]];
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * 0.75, s = Math.sin(a) * 0.75; L.push([line([[-c, -s], [c, s]], 0.13), C.ink]); }
  L.push([circ(0.24), C.red]);
  return L;
}
export function rowboat() {
  return [...cat(-0.01, 0.052, 1.1, false), [smooth([[-0.13, 0.078], [-0.09, 0.01], [0, -0.002], [0.09, 0.012], [0.14, 0.082], [0.03, 0.064], [-0.05, 0.064]]), C.brown], [line([[-0.126, 0.07], [-0.05, 0.058], [0.03, 0.058], [0.136, 0.074]], 0.008), C.cream]];
}
export const oar = () => [[line([[0, 0], [0.052, -0.085]], 0.008), C.ink], [circ(0.014, 0.058, -0.095, 0.7, 1.5), C.red], [line([[-0.022, 0.036], [0, 0]], 0.008), C.ink]];
export function steamer() {
  return [...cat(0.075, 0.07, 1, false), [smooth([[-0.17, 0.072], [-0.14, 0.006], [0, 0], [0.13, 0.008], [0.18, 0.076], [0, 0.064]]), C.red], [line([[-0.16, 0.052], [0.16, 0.055]], 0.008), C.cream],
    [rr(0.15, 0.058, 0.012, -0.05, 0.096), C.cream], ...[-0.1, -0.065, -0.03, 0.005].map((x) => [circ(0.011, x, 0.098), C.ink]), [rr(0.17, 0.011, 0.005, -0.05, 0.128), C.ink],
    [rr(0.036, 0.07, 0.006, -0.065, 0.165), C.ink], [rr(0.04, 0.018, 0.004, -0.065, 0.185), C.red]];
}
export function balloon() {
  const L = [], body = (w) => smooth([[0, 0.085], [0.06 * w, 0.12], [0.125 * w, 0.2], [0.11 * w, 0.29], [0, 0.33], [-0.11 * w, 0.29], [-0.125 * w, 0.2], [-0.06 * w, 0.12]]);
  L.push([line([[-0.045, 0.03], [-0.05, 0.11]], 0.005), C.ink], [line([[0.045, 0.03], [0.05, 0.11]], 0.005), C.ink]);
  [[1, C.red], [0.72, C.cream], [0.44, C.blue], [0.16, C.cream]].forEach(([w, c]) => L.push([body(w), c]));
  L.push(...cat(0, -0.008, 0.9, false), [rr(0.1, 0.05, 0.012, 0, 0.012), C.brown], [line([[-0.048, 0.038], [0.048, 0.038]], 0.009), C.ink]);
  return L;
}
export function plane() {
  return [[smooth([[-0.15, 0.09], [-0.125, 0.095], [-0.085, 0.05], [-0.095, 0.035]]), C.red], ...cat(-0.01, 0.045, 0.9, false),
    [smooth([[-0.14, 0.04], [-0.04, 0.062], [0.08, 0.064], [0.115, 0.036], [0.08, 0.004], [-0.03, 0]]), C.red], [line([[-0.1, 0.036], [0.08, 0.034]], 0.007), C.cream],
    [rr(0.1, 0.019, 0.009, 0.012, 0.012), C.cream], [rr(0.02, 0.036, 0.008, 0.11, 0.034), C.ink]];
}
export const propeller = () => [[circ(0.009, 0, 0.038, 1, 4.6), C.ink], [circ(0.009, 0, -0.038, 1, 4.6), C.ink], [circ(0.011), C.cream]];
export const horseLegs = (a, b) => [[line([[a, 0.09], [a + 0.006, 0.05], [a, 0.006]], 0.014), C.brown], [line([[b, 0.09], [b - 0.006, 0.05], [b, 0.006]], 0.014), C.brown]];
// the whole background: yellow sky panel, water with scalloped waves, the curved bridge
export const deckY = (x) => 0.29 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 0.14) / 1.36)));
export function background() {
  const xs = Array.from({ length: 49 }, (_, i) => 0.14 + i * 1.36 / 48), band = (top, bottom) => poly([...xs.map((x) => [x, deckY(x) + top]), ...xs.slice().reverse().map((x) => [x, deckY(x) + bottom])]);
  const L = [[rr(1.36, 1.17, 0.07, 0.82, 0.585), C.sky]];
  for (const x of [0.19, 0.79, 1.45]) L.push([rr(0.05, deckY(x) - 0.06, 0.008, x, (deckY(x) + 0.06) / 2), C.ink]);
  for (const [a, b] of [[0.215, 0.765], [0.815, 1.425]]) L.push([line(Array.from({ length: 17 }, (_, i) => { const x = a + (b - a) * i / 16; return [x, 0.14 + (deckY(x) - 0.17) * Math.sin(Math.PI * i / 16) ** 0.6]; }), 0.012), C.ink]);
  L.push([band(-0.002, -0.028), C.ink], [band(-0.028, -0.039), C.red]);
  return L;
}
export function water(y0, amp, phase, color) {                // one wave strip, scalloped along the top
  const pts = [[0.14, 0]];
  for (let i = 0; i <= 160; i++) { const x = 0.14 + i * 1.36 / 160; pts.push([x, y0 + amp * Math.abs(Math.sin((x + phase) * Math.PI / 0.085))]); }
  pts.push([1.5, 0]);
  return [[poly(pts), color]];
}
