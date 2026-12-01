import type {Keyframe} from "./types";
import {monotoneCubicInterpolate} from "./spline";

export function frameToTime(
  knots: Keyframe<number>[],
  frame: number,
): number {
  return monotoneCubicInterpolate(knots, frame);
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
