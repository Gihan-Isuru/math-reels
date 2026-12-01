import {describe, expect, it} from "vitest";
import {formatExactProduct, parseRatio, rationalProduct} from "../../src/core/ratio";
import {missDistance} from "../../src/templates/meet-again/events";

describe("parseRatio", () => {
  it("parses exact decimals and fractions", () => {
    expect(parseRatio("3.14")).toEqual({kind: "rational", p: 157n, q: 50n, text: "3.14"});
    expect(parseRatio("22/7")).toEqual({kind: "rational", p: 22n, q: 7n, text: "22/7"});
  });

  it("parses pi", () => {
    expect(parseRatio("pi")).toMatchObject({kind: "irrational", symbol: "pi", text: "pi"});
  });
});

describe("exact products", () => {
  it("formats decimal products exactly", () => {
    const ratio = parseRatio("3.14");
    expect(rationalProduct(15, ratio)).toBe("47.1");
    expect(rationalProduct(7, ratio)).toBe("21.98");
    expect(rationalProduct(50, ratio)).toBe("157");
    expect(formatExactProduct(50, ratio)).toBe("50 × 3.14 = 157");
  });

  it("formats fraction products exactly", () => {
    const ratio = parseRatio("22/7");
    expect(rationalProduct(7, ratio)).toBe("22");
  });
});

describe("miss distances", () => {
  it("uses 3.14 with the expected close miss", () => {
    expect(missDistance(7, 3.14)).toBeCloseTo(0.1256, 3);
  });
});
