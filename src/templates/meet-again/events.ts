import {formatExactProduct, parseRatio, type Ratio} from "../../core/ratio";

export type Checkpoint = {
  k: number;
  product: string;
  miss: number;
  kind: "plain" | "near" | "meet";
};

export function meetAt(ratio: Ratio): number | null {
  if (ratio.kind === "irrational") return null;
  return Number(ratio.q);
}

export function missDistance(k: number, omega2: number): number {
  return 2 * Math.abs(Math.sin(Math.PI * k * omega2));
}

export function buildCheckpoints(
  x: string,
  maxAttempts = 50,
  closeUps = 1,
): Checkpoint[] {
  const ratio = parseRatio(x);
  const K = ratio.kind === "rational"
    ? meetAt(ratio)!
    : maxAttempts;

  const omega2 = ratio.kind === "rational" ? Number(ratio.p) / Number(ratio.q) : ratio.value;
  const missValues = Array.from({length: K}, (_, index) => {
    const k = index + 1;
    return {k, miss: missDistance(k, omega2)};
  });

  const nearKs = ratio.kind === "irrational"
    ? missValues
        .filter(({k}) => k > 0)
        .sort((a, b) => {
          const difference = a.miss - b.miss;
          if (Math.abs(difference) < 1e-9) return a.k - b.k;
          return difference;
        })
        .slice(0, closeUps)
        .map(({k}) => k)
    : missValues
        .filter(({k}) => k !== K)
        .sort((a, b) => {
          const difference = a.miss - b.miss;
          if (Math.abs(difference) < 1e-9) return a.k - b.k;
          return difference;
        })
        .slice(0, closeUps)
        .map(({k}) => k);

  const nearSet = new Set(nearKs);

  return missValues.map(({k, miss}) => ({
    k,
    product: formatExactProduct(k, ratio),
    miss,
    kind: k === meetAt(ratio) ? "meet" : nearSet.has(k) ? "near" : "plain",
  }));
}
