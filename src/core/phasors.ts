import type {Phasor, Vec} from "./types";

export function phasorPoint(phasor: Phasor, t: number): Vec {
  const phase = phasor.phase ?? 0;
  const angle = phase + phasor.omega * t;
  return [phasor.r * Math.cos(angle), phasor.r * Math.sin(angle)];
}

export function jointPositions(
  t: number,
  omega2: number,
  r1 = 1,
  r2 = 1,
): [Vec, Vec, Vec] {
  const elbow = phasorPoint({r: r1, omega: 1}, t);
  const tipOffset = phasorPoint({r: r2, omega: omega2}, t);
  return [[0, 0], elbow, [elbow[0] + tipOffset[0], elbow[1] + tipOffset[1]]];
}

export function targetPoint(r1 = 1, r2 = 1): Vec {
  return [r1 + r2, 0];
}
