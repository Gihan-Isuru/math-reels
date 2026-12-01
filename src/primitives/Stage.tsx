import React, {useLayoutEffect, useMemo, useRef} from "react";
import {AbsoluteFill} from "remotion";
import {fitCamera, projectPoint} from "../core/camera";
import {jointPositions, targetPoint} from "../core/phasors";
import {sampleCurve} from "../core/sampling";
import type {Vec} from "../core/types";
import {theme} from "../theme/tokens";

type StageProps = {
  t: number;
  tEnd?: number;
  omega2: number;
  camera?: {center: [number, number]; scale: number};
  goldMix?: number;
  meetProgress?: number;
};

export const Stage: React.FC<StageProps> = ({
  t,
  tEnd = 2 * Math.PI * 50,
  omega2,
  camera: cameraOverride,
  goldMix = 0,
  meetProgress = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const points = useMemo(
    () => sampleCurve(tEnd, omega2),
    [omega2, tEnd],
  );

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    const camera = cameraOverride ?? fitCamera();
    const origin: Vec = [540, 870];

    const worldOrigin: Vec = [0, 0];
    const screenOrigin = projectPoint(camera, origin, worldOrigin);
    const screenPoint = (point: Vec) => projectPoint(camera, origin, point);
    const sampleCount = Math.min(
      points.length / 2,
      Math.floor(t / 0.008) + 1,
    );

    context.save();
    context.globalCompositeOperation = "lighter";
    context.strokeStyle = goldMix > 0.5
      ? `rgba(236,198,84,${0.55 + goldMix * 0.05})`
      : `rgba(248,245,239,${0.55 - goldMix * 0.1})`;
    context.lineWidth = 1.6;
    context.beginPath();
    for (let i = 0; i < sampleCount; i++) {
      const world = [points[i * 2], points[i * 2 + 1]] as Vec;
      const screen = screenPoint(world);
      if (i === 0) context.moveTo(screen[0], screen[1]);
      else context.lineTo(screen[0], screen[1]);
    }
    const [, , liveTip] = jointPositions(t, omega2);
    const liveTipScreen = screenPoint(liveTip);
    context.lineTo(liveTipScreen[0], liveTipScreen[1]);
    context.stroke();
    context.restore();

    const [, elbow, tip] = jointPositions(t, omega2);
    const elbowScreen = screenPoint(elbow);
    const tipScreen = screenPoint(tip);
    const targetScreen = screenPoint(targetPoint());

    context.strokeStyle = "rgba(248,245,239,0.95)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(screenOrigin[0], screenOrigin[1]);
    context.lineTo(elbowScreen[0], elbowScreen[1]);
    context.lineTo(tipScreen[0], tipScreen[1]);
    context.stroke();

    context.fillStyle = theme.text;
    context.beginPath();
    context.arc(screenOrigin[0], screenOrigin[1], 5, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(elbowScreen[0], elbowScreen[1], 5, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.shadowColor = "rgba(248,245,239,0.95)";
    context.shadowBlur = 18;
    context.fillStyle = theme.text;
    context.beginPath();
    context.arc(tipScreen[0], tipScreen[1], 8, 0, Math.PI * 2);
    context.fill();
    context.restore();

    if (meetProgress > 0) {
      context.save();
      context.globalAlpha = 1 - meetProgress;
      context.strokeStyle = theme.accent;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(
        targetScreen[0],
        targetScreen[1],
        9 + meetProgress * 90,
        0,
        Math.PI * 2,
      );
      context.stroke();
      context.restore();
    }

    context.save();
    context.shadowColor = "rgba(236,198,84,0.95)";
    context.shadowBlur = 22;
    context.fillStyle = theme.accent;
    context.beginPath();
    context.arc(targetScreen[0], targetScreen[1], 9, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }, [points, t, omega2, cameraOverride]);

  return (
    <AbsoluteFill>
      <canvas
        ref={canvasRef}
        width={1080}
        height={1920}
        style={{width: 1080, height: 1920}}
      />
    </AbsoluteFill>
  );
};
