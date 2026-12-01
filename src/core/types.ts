export type Vec = [number, number];

export type Phasor = {
  r: number;
  omega: number;
  phase?: number;
};

export type Ratio =
  | {kind: "rational"; p: bigint; q: bigint; text: string}
  | {kind: "irrational"; symbol: "pi"; value: number; text: string};

export type Keyframe<T> = {
  frame: number;
  value: T;
  ease?: EaseName;
};

export type EaseName = "linear" | "smooth";
