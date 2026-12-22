// How far a healthy adult hand can bend, in degrees. Nothing the realistic hand does goes past these.
// Fingers: means of seven studies (PMC4372184, table 3); knuckle: 90 (PMC9218764), backward PMC6436119; wrist and thumb: eatonhand.com
// (clf218). Tip joint: it follows the middle one (about 2/3 of it, the usual rule in hand animation) with some play.
// The thumb's base (opposition, adduction) turns about two axes at once: no published number fits it, see BASE.
const D = Math.PI / 180;
export const HAND_LIMITS = {
  knuckle: [-25, 90], middle: [0, 107], tip: [0, 70], tipPlay: 20, thumbKnuckle: [-10, 55], thumbTip: [-15, 80],
  wrist: { palmward: 75, back: 70, thumbward: 20, littleward: 35 },
};
const BASE = [[-0.4, 1.7], [-0.9, 0.9]];                        // radians, judged by eye on hand-lineup
const L = HAND_LIMITS, fit = (x, [lo, hi], k = D) => Math.min(hi * k, Math.max(lo * k, x));

// a pose (17 numbers, real-hand-pose.js) with every joint brought inside its range, in place
export function limitPose(p) {
  for (let i = 0; i < 12; i += 3) { p[i] = fit(p[i], L.knuckle); p[i + 1] = fit(p[i + 1], L.middle); p[i + 2] = Math.min(fit(p[i + 2], L.tip), p[i + 1] * 2 / 3 + L.tipPlay * D); }
  p[13] = fit(p[13], BASE[0], 1); p[14] = fit(p[14], BASE[1], 1); p[15] = fit(p[15], L.thumbKnuckle); p[16] = fit(p[16], L.thumbTip); return p;
}

// d: the way from the wrist to the elbow, a unit Vector3 in the hand's frame (fingers +y, palm +z, thumb +x * s).
// Brings it inside the wrist's range (in place: the hand stays on its thing, the forearm swings) and returns the bend that
// was asked for: { palm, thumb } degrees (minus = back of the hand / little finger), over: 1 = at the limit, 1.5 = half too far.
export function limitWrist(d, s = 1) {
  const side = Math.hypot(d.x, d.z), a = Math.atan2(side, -d.y); if (side < 1e-6 && d.y < 0) return { palm: 0, thumb: 0, over: 0 };
  const x = side < 1e-6 ? 0 : d.x * s / side, z = side < 1e-6 ? 1 : d.z / side, palm = a * z / D, thumb = a * x / D, w = L.wrist;
  const over = Math.hypot(palm / (palm > 0 ? w.palmward : w.back), thumb / (thumb > 0 ? w.thumbward : w.littleward));
  if (over > 1) { const b = a / over; d.set(s * x * Math.sin(b), -Math.cos(b), z * Math.sin(b)); }
  return { palm, thumb, over };
}
