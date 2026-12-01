import {describe, expect, it} from "vitest";
import {frameToTime} from "../../../src/core/timeline";
import {planMeetAgain} from "../../../src/templates/meet-again/plan";
import {frameState} from "../../../src/templates/meet-again/frameState";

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
});
