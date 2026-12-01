import type {Keyframe} from "../../core/types";
import {parseRatio} from "../../core/ratio";
import {buildCheckpoints, meetAt, type Checkpoint} from "./events";

export type CameraKey = {
  center: [number, number];
  logScale: number;
};

export type Beat = {
  kind: "intro" | "trace" | "closeUp" | "meet" | "outro";
  f0: number;
  f1: number;
};

export type Plan = {
  fps: number;
  durationInFrames: number;
  ratio: ReturnType<typeof parseRatio>;
  meetAt: number | null;
  tEnd: number;
  checkpoints: Checkpoint[];
  time: Keyframe<number>[];
  camera: Keyframe<CameraKey>[];
  beats: Beat[];
};

export function planMeetAgain(
  x = "3.14",
  fps = 30,
  seconds = 25,
  teachAttempts = 3,
  closeUps = 1,
): Plan {
  const ratio = parseRatio(x);
  const meeting = meetAt(ratio);
  const maxAttempts = meeting ?? 50;
  const checkpoints = buildCheckpoints(x, maxAttempts, closeUps);
  const durationInFrames = fps * seconds;
  const introFrames = Math.round(1.5 * fps);
  const outroFrames = 3 * fps;
  const traceFrames = durationInFrames - introFrames - outroFrames;

  let weightTotal = 0;
  const weights = checkpoints.map((checkpoint) => {
    if (checkpoint.k <= teachAttempts) return 1;
    if (checkpoint.kind === "near") return 2.5;
    if (checkpoint.kind === "meet") return 3;
    const plainIndex = checkpoint.k - teachAttempts;
    const plainCount = Math.max(1, maxAttempts - teachAttempts);
    const progress = plainIndex / plainCount;
    return 0.35 * (1 - progress) + 0.05 * progress;
  });

  weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  let elapsed = introFrames;
  const time: Keyframe<number>[] = [
    {frame: 0, value: 0},
    {frame: introFrames, value: 0},
  ];

  const beats: Beat[] = [
    {kind: "intro", f0: 0, f1: introFrames},
  ];
  let previousFrame = introFrames;
  let meetFrame = durationInFrames - outroFrames;

  for (let i = 0; i < checkpoints.length; i++) {
    const checkpoint = checkpoints[i];
    elapsed += Math.round(traceFrames * weights[i] / weightTotal);
    const checkpointFrame = i === checkpoints.length - 1
      ? durationInFrames - outroFrames
      : Math.min(durationInFrames - outroFrames, elapsed);
    const t = 2 * Math.PI * checkpoint.k;

    if (checkpoint.kind === "near" && i > 0) {
      const extraFrame = Math.round(previousFrame + (checkpointFrame - previousFrame) * 0.75);
      const previousT = 2 * Math.PI * checkpoints[i - 1].k;
      time.push({frame: extraFrame, value: previousT + (t - previousT) * 0.95});
    }

    if (checkpoint.kind === "meet" && i > 0) {
      const extraFrame = Math.round(previousFrame + (checkpointFrame - previousFrame) * 0.95);
      const previousT = 2 * Math.PI * checkpoints[i - 1].k;
      time.push({frame: extraFrame, value: previousT + (t - previousT) * 0.95});
    }

    time.push({frame: checkpointFrame, value: t});
    previousFrame = checkpointFrame;
    if (checkpoint.kind === "meet") meetFrame = checkpointFrame;
  }

  time.push({frame: durationInFrames - outroFrames, value: meetFrame === durationInFrames - outroFrames ? 2 * Math.PI * maxAttempts : 2 * Math.PI * maxAttempts});
  time.push({frame: durationInFrames, value: 2 * Math.PI * maxAttempts});

  beats.push({kind: "trace", f0: introFrames, f1: meetFrame});
  if (meeting !== null) {
    beats.push({kind: "meet", f0: meetFrame - 0.5 * fps, f1: meetFrame + 1 * fps});
  }
  beats.push({kind: "outro", f0: durationInFrames - outroFrames, f1: durationInFrames});

  const fitScale = (1080 * 0.735) / 4;
  const fitLogScale = Math.log(fitScale);
  const target: [number, number] = [2, 0];
  const camera: Keyframe<CameraKey>[] = [
    {frame: 0, value: {center: [0, 0], logScale: fitLogScale}},
  ];

  for (const checkpoint of checkpoints) {
    if (checkpoint.kind !== "near" && checkpoint.kind !== "meet") continue;
    const t = 2 * Math.PI * checkpoint.k;
    const checkpointFrame = time.find(({value}) => Math.abs(value - t) < 1e-9)?.frame;
    if (checkpointFrame === undefined) continue;

    const missScale = checkpoint.miss > 0
      ? (1080 * 0.25) / checkpoint.miss
      : fitScale * 40;
    const focusScale = Math.min(fitScale * 40, missScale);
    const focusLogScale = Math.log(focusScale);
    const pre = Math.max(introFrames, checkpointFrame - 18);
    const hold = checkpointFrame + (checkpoint.kind === "meet" ? 30 : 12);
    const post = Math.min(durationInFrames - outroFrames, hold + 18);

    camera.push(
      {frame: pre, value: {center: [0, 0], logScale: fitLogScale}, ease: "smooth"},
      {frame: checkpointFrame, value: {center: target, logScale: focusLogScale}, ease: "smooth"},
      {frame: hold, value: {center: target, logScale: focusLogScale}, ease: "smooth"},
      {frame: post, value: {center: [0, 0], logScale: fitLogScale}, ease: "smooth"},
    );
  }

  camera.push({
    frame: durationInFrames,
    value: {center: [0, 0], logScale: fitLogScale},
  });
  camera.sort((a, b) => a.frame - b.frame);

  return {
    fps,
    durationInFrames,
    ratio,
    meetAt: meeting,
    tEnd: 2 * Math.PI * maxAttempts,
    checkpoints,
    time,
    camera,
    beats,
  };
}
