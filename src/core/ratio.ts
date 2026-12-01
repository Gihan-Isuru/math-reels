export type Ratio =
  | {kind: "rational"; p: bigint; q: bigint; text: string}
  | {kind: "irrational"; symbol: "pi"; value: number; text: string};

export function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    [x, y] = [y, x % y];
  }
  return x;
}

export function parseRatio(input: string): Ratio {
  const text = input.trim();
  if (text.toLowerCase() === "pi") {
    return {kind: "irrational", symbol: "pi", value: Math.PI, text};
  }

  if (/^[+-]?\d+\/[+-]?\d+$/.test(text)) {
    const [pn, qn] = text.split("/");
    let p = BigInt(pn);
    let q = BigInt(qn);
    if (q === 0n) throw new Error("Ratio denominator cannot be zero");
    if (q < 0n) {
      p = -p;
      q = -q;
    }
    const divisor = gcd(p, q);
    return {kind: "rational", p: p / divisor, q: q / divisor, text};
  }

  if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
    const negative = text.startsWith("-");
    const unsigned = text.replace(/^[+-]/, "");
    const [whole, fractional = ""] = unsigned.split(".");
    const digits = `${whole || "0"}${fractional}`;
    let p = BigInt(digits);
    if (negative) p = -p;
    const q = 10n ** BigInt(fractional.length);
    const divisor = gcd(p, q);
    return {kind: "rational", p: p / divisor, q: q / divisor, text};
  }

  throw new Error(`Unsupported ratio: ${input}`);
}

export function rationalProduct(k: number, ratio: Ratio): string {
  if (!Number.isInteger(k) || k < 0) throw new Error("k must be a non-negative integer");

  if (ratio.kind === "irrational") {
    return `${k} × ${ratio.text}`;
  }

  let numerator = BigInt(k) * ratio.p;
  const denominator = ratio.q;

  if (denominator === 1n) return numerator.toString();

  if (ratio.text.includes(".") || /^\s*[+-]?\d+(?:\.\d*)?\s*$/.test(ratio.text)) {
    const decimalPlaces = (ratio.text.split(".")[1] ?? "").length;
    const scale = 10n ** BigInt(decimalPlaces);
    const reducedNumerator = numerator;
    const reducedDenominator = denominator;
    const divisor = gcd(reducedNumerator, reducedDenominator);
    const n = reducedNumerator / divisor;
    const d = reducedDenominator / divisor;

    if (d === 1n) return n.toString();
    if (d !== scale && scale % d !== 0n) {
      return `${n}/${d}`;
    }

    const factor = scale / d;
    const decimalNumerator = n * factor;
    if (decimalNumerator === 0n) return "0";
    const sign = decimalNumerator < 0n ? "-" : "";
    const digits = (decimalNumerator < 0n ? -decimalNumerator : decimalNumerator).toString().padStart(decimalPlaces + 1, "0");
    const split = digits.length - decimalPlaces;
    let result = `${digits.slice(0, split)}.${digits.slice(split)}`;
    result = sign + result;
    result = result.replace(/\.?0+$/, "");
    return result;
  }

  const divisor = gcd(numerator, denominator);
  numerator /= divisor;
  const q = denominator / divisor;
  return q === 1n ? numerator.toString() : `${numerator}/${q}`;
}

export function formatExactProduct(k: number, ratio: Ratio): string {
  return `${k} × ${ratio.text} = ${rationalProduct(k, ratio)}`;
}
