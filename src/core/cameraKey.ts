import type {Keyframe} from "./types";
import type {CameraKey} from "../templates/meet-again/plan";

function smooth01(value: number): number {
  return value * value * (3 - 2 * value);
}

export function interpolateCamera(
  keys: Keyframe<CameraKey>[],
  frame: number,
): {center: [number, number]; scale: number} {
  if (keys.length === 0) {
    return {center: [0, 0], scale: 198.45};
  }
  if (frame <= keys[0].frame) {
    return {
      center: keys[0].value.center,
      scale: Math.exp(keys[0].value.logScale),
    };
  }
  if (frame >= keys[keys.length - 1].frame) {
    return {
      center: keys[keys.length - 1].value.center,
      scale: Math.exp(keys[keys.length - 1].value.logScale),
    };
  }

  let right = 1;
  while (right < keys.length && keys[right].frame < frame) right++;
  const left = right - 1;
  const a = keys[left];
  const b = keys[right];
  const span = b.frame - a.frame;
  const raw = span === 0 ? 1 : (frame - a.frame) / span;
  const s = a.ease === "smooth" || b.ease === "smooth" ? smooth01(raw) : raw;

  return {
    center: [
      a.value.center[0] + (b.value.center[0] - a.value.center[0]) * s,
      a.value.center[1] + (b.value.center[1] - a.value.center[1]) * s,
    ],
    scale: Math.exp(
      a.value.logScale + (b.value.logScale - a.value.logScale) * s,
    ),
  };
}
