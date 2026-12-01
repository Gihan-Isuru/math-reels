import {describe, expect, it} from "vitest";
import {jointPositions, targetPoint} from "./phasors";

describe("phasors", () => {
  it("starts with both arms on +x", () => {
    const [origin, elbow, tip] = jointPositions(0, 3.14);
    expect(origin).toEqual([0, 0]);
    expect(elbow[0]).toBeCloseTo(1);
    expect(elbow[1]).toBeCloseTo(0);
    expect(tip[0]).toBeCloseTo(2);
    expect(tip[1]).toBeCloseTo(0);
  });

  it("returns the fixed target", () => {
    expect(targetPoint()).toEqual([2, 0]);
  });
});
