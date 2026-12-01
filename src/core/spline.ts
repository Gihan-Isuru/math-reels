import type {Keyframe} from "./types";

export function monotoneCubicInterpolate(
  knots: Keyframe<number>[],
  frame: number,
): number {
  if (knots.length === 0) return 0;
  if (frame <= knots[0].frame) return knots[0].value;
  if (frame >= knots[knots.length - 1].frame) return knots[knots.length - 1].value;

  let right = 1;
  while (right < knots.length && knots[right].frame < frame) right++;
  const left = right - 1;
  const a = knots[left];
  const b = knots[right];

  if (b.frame === a.frame) return b.value;
  if (b.value === a.value) return a.value;

  const span = b.frame - a.frame;
  const s = (frame - a.frame) / span;
  const smooth = s * s * (3 - 2 * s);
  return a.value + (b.value - a.value) * smooth;
}
