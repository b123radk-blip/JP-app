import { readFileSync } from 'node:fs';
import { goalShapes, shapeText } from './plan-shapes.mjs';

export function readJSON(file) {
  try { return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { console.error('SHAPE ' + file + ': ' + e.message); process.exit(2); }
}
export function checkedGoals(file, loop = 99) {
  if (!file) return [];
  const goals = readJSON(file), bad = goalShapes(goals, loop);
  if (bad.length) { console.error(shapeText(bad, file)); process.exit(2); }
  return goals;
}
