import {describe, expect, it} from "vitest";
import {parseRatio} from "../../../src/core/ratio";
import {buildCheckpoints, meetAt, missDistance} from "../../../src/templates/meet-again/events";

describe("meet-again events", () => {
  it("finds rational meeting attempts", () => {
    expect(meetAt(parseRatio("3.14"))).toBe(50);
    expect(meetAt(parseRatio("22/7"))).toBe(7);
  });

  it("does not meet for pi", () => {
    expect(meetAt(parseRatio("pi"))).toBeNull();
  });

  it("marks the 3.14 closest misses", () => {
    const checkpoints = buildCheckpoints("3.14", 50, 2);
    const near = checkpoints.filter(({kind}) => kind === "near").map(({k}) => k);
    expect(near).toEqual([7, 43]);
  });

  it("meets exactly on attempt 50", () => {
    const checkpoints = buildCheckpoints("3.14", 50, 1);
    expect(checkpoints.at(-1)?.kind).toBe("meet");
    expect(missDistance(50, 3.14)).toBeCloseTo(0, 12);
  });
});
