import {describe, expect, it} from "vitest";
import {frameToTime} from "../../../src/core/timeline";
import {planMeetAgain} from "../../../src/templates/meet-again/plan";
import {frameState} from "../../../src/templates/meet-again/frameState";
import {interpolateCamera} from "../../../src/core/cameraKey";

describe("meet-again planner", () => {
  const plan = planMeetAgain("3.14", 30, 25);

  it("creates a 25 second plan", () => {
    expect(plan.durationInFrames).toBe(750);
    expect(plan.meetAt).toBe(50);
  });

  it("starts at zero and ends at the meet time", () => {
    expect(frameToTime(plan.time, 0)).toBe(0);
    expect(frameToTime(plan.time, 749)).toBeCloseTo(plan.tEnd);
  });

  it("lands the meet checkpoint at exactly 2πq", () => {
    const meetCheckpoint = plan.checkpoints.find(({kind}) => kind === "meet");
    expect(meetCheckpoint?.k).toBe(50);
    const meetBeat = plan.beats.find(({kind}) => kind === "meet");
    expect(meetBeat).toBeDefined();
    const meetFrame = plan.beats.find(({kind}) => kind === "outro")!.f0;
    const meetKnot = plan.time.find(
      ({frame, value}) => frame === meetFrame && value === 2 * Math.PI * 50,
    );
    expect(meetKnot).toBeDefined();
    expect(frameToTime(plan.time, meetFrame)).toBe(2 * Math.PI * 50);
  });

  it("never decreases its math clock", () => {
    let previous = frameToTime(plan.time, 0);
    for (let frame = 1; frame < plan.durationInFrames; frame++) {
      const current = frameToTime(plan.time, frame);
      expect(current).toBeGreaterThanOrEqual(previous);
      previous = current;
    }
  });

  it("derives attempt and beat state per frame", () => {
    expect(frameState(plan, 0).beat).toBe("intro");
    expect(frameState(plan, 100).attempt).toBeGreaterThan(1);
  });

  it("creates a focused camera for the near miss and meet", () => {
    const near = plan.checkpoints.find(({kind}) => kind === "near");
    expect(near?.k).toBe(7);

    const focusedKeys = plan.camera.filter(
      ({value}) => value.center[0] === 2 && value.center[1] === 0,
    );
    expect(focusedKeys.length).toBeGreaterThanOrEqual(4);

    const heldCamera = interpolateCamera(plan.camera, focusedKeys[0].frame);
    expect(heldCamera.center).toEqual([2, 0]);
    expect(heldCamera.scale).toBeGreaterThan(interpolateCamera(plan.camera, 0).scale);
  });

  it("starts the gold trail at the meet beat", () => {
    const stateBefore = frameState(plan, 600);
    const stateAtMeet = frameState(plan, 660);
    expect(stateBefore.goldMix).toBeGreaterThanOrEqual(0);
    expect(stateBefore.goldMix).toBeLessThan(1);
    expect(stateAtMeet.goldMix).toBeGreaterThan(0);
  });
});
