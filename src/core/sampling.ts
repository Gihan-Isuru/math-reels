import type {Vec} from "./types";

export function sampleCurve(
  tEnd: number,
  omega2: number,
  dt = 0.008,
  r1 = 1,
  r2 = 1,
): Float32Array {
  const count = Math.ceil(tEnd / dt) + 1;
  const points = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const t = Math.min(i * dt, tEnd);
    const x1 = r1 * Math.cos(t);
    const y1 = r1 * Math.sin(t);
    const x2 = r2 * Math.cos(omega2 * t);
    const y2 = r2 * Math.sin(omega2 * t);
    points[i * 2] = x1 + x2;
    points[i * 2 + 1] = y1 + y2;
  }
  return points;
}

export function pointFromSamples(points: Float32Array, index: number): Vec {
  return [points[index * 2], points[index * 2 + 1]];
}
