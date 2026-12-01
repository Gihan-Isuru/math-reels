import type {Vec} from "./types";

export type Camera = {
  center: Vec;
  scale: number;
};

export type CameraKey = {
  center: Vec;
  logScale: number;
};

export function fitCamera(
  width = 1080,
  height = 1920,
  worldRadius = 2,
): Camera {
  return {
    center: [0, 0],
    scale: (width * 0.735) / (worldRadius * 2),
  };
}

export function projectPoint(camera: Camera, origin: Vec, point: Vec): Vec {
  return [
    origin[0] + (point[0] - camera.center[0]) * camera.scale,
    origin[1] - (point[1] - camera.center[1]) * camera.scale,
  ];
}
