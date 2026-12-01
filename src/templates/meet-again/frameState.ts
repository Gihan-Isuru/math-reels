import {frameToTime, clamp01} from "../../core/timeline";
import type {Plan} from "./plan";
import {interpolateCamera} from "../../core/cameraKey";

export type FrameState = {
  t: number;
  attempt: number;
  lastCheck: Plan["checkpoints"][number] | null;
  beat: Plan["beats"][number]["kind"];
  beatProgress: number;
  camera: {center: [number, number]; scale: number};
};

export function frameState(plan: Plan, frame: number): FrameState {
  const t = frameToTime(plan.time, frame);
  const attempt = Math.min(
    plan.checkpoints.length,
    Math.max(1, Math.floor(t / (2 * Math.PI)) + 1),
  );
  const lastCheck = plan.checkpoints.filter(({k}) => k <= attempt).at(-1) ?? null;

  let beat = plan.beats[0];
  for (const candidate of plan.beats) {
    if (frame >= candidate.f0 && frame <= candidate.f1) beat = candidate;
  }
  const beatProgress = clamp01(
    (frame - beat.f0) / Math.max(1, beat.f1 - beat.f0),
  );

  const camera = interpolateCamera(plan.camera, frame);

  return {t, attempt, lastCheck, beat: beat.kind, beatProgress, camera};
}
