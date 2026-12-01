import type {MeetAgainSpec} from "../templates/meet-again/schema";

export const pi314: MeetAgainSpec = {
  id: "pi-3-14",
  x: "3.14",
  copy: {
    headline: "If π were 3.14, we'd meet again",
    tipLabel: "you",
    targetLabel: "the right person",
    counter: "attempt {k}",
    counterMet: "met on attempt {k}",
    introFormula: "e^{it} + e^{3.14\\,it}",
    checkFormula: "{k} × {x} = {kx}",
    punchline: "k × π is never a whole number",
  },
  brand: {lead: "odd", tail: "theorems"},
};
