// The hand holding chopsticks, the correct way: the lower one still, in the web of the thumb and on the ring finger, the
// upper one between thumb, index and middle finger. Found by a search (contacts, nothing through anything, joint limits)
// for tips 0, 0.12 and 0.2 hand lengths apart; right hand's frame, hand lengths. Used through h.sticks / h.placeSticks.
// Below it a pen in the writing grip, found the same way: thumb, index and middle finger round it, the shaft on the index
// knuckle, the hand lying on its little finger's side with the nib on the same sheet. Used through h.pen / h.placePen.
import * as THREE from 'three';
const HOLD = [[0, [0.457, 1.3, 0.525, 0.506, 1.361, 0.156, 0.632, 0.575, 0.348, 0.692, 0.625, 0.378, 0.203, 0.518, 0.291, 0.077, 0.276]],
  [0.12, [0.433, 1.121, 0.205, 0.599, 0.966, 0, 0.632, 0.575, 0.348, 0.692, 0.625, 0.378, 0.13, 0.529, 0.181, 0.205, 0.141]],
  [0.2, [0.47, 0.91, 0.013, 0.749, 0.464, 0, 0.632, 0.575, 0.348, 0.692, 0.625, 0.378, 0.07, 0.494, 0.156, 0.246, 0.013]]];
const WEB = [0.202, 0.36, 0.148], KNUCKLE = [0.275, 0.5, 0.237], TIP = [-0.391, 1.01, 0.496], UP = [0.777, 0.514, 0.364];
export const STICKS = { widest: 0.2, long: 1.3, up: UP };

// the pose for tips `gap` apart (hand lengths)
export function stickPose(gap, out = []) {
  const g = Math.min(STICKS.widest, Math.max(0, gap)), i = g < HOLD[1][0] ? 0 : 1, [a, p] = HOLD[i], [b, q] = HOLD[i + 1], k = (g - a) / (b - a);
  for (let n = 0; n < 17; n++) out[n] = p[n] + (q[n] - p[n]) * k; return out;
}
// stick 0 (still) or 1 (moving): its thick end and its tip
export function stickLine(i, gap, from, to) {
  to.fromArray(TIP); if (i) to.addScaledVector(from.fromArray(UP), Math.min(STICKS.widest, Math.max(0, gap)));
  from.fromArray(i ? KNUCKLE : WEB).sub(to).normalize().multiplyScalar(STICKS.long).add(to); return { from, to };
}

const NIB = [-0.002, 0.702, 0.51], REST = [0.247, 0.49, -0.025];
export const PEN = { pose: [0.471, 1.35, 0.042, 0.886, 0.788, 0.375, 0.949, 0.999, 0.451, 1.291, 1.205, 0.499, 0.481, 0.554, 0.412, 0.041, -0.135], up: [0.721, -0.05, -0.691], long: 0.8, r: 0.024 };     // up: away from the paper
export function penLine(from, to) { to.fromArray(NIB); from.fromArray(REST).sub(to).normalize().multiplyScalar(PEN.long).add(to); return { from, to }; }
