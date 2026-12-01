import type {MeetAgainSpec} from "../templates/meet-again/schema";

export const pi227: MeetAgainSpec = {
  id: "pi-22-7",
  x: "22/7",
  copy: {
    headline: "If π were 22/7, we'd meet again",
    tipLabel: "you",
    targetLabel: "the right person",
    counter: "attempt {k}",
    counterMet: "met on attempt {k}",
    introFormula: "e^{it} + e^{22/7\\,it}",
    checkFormula: "{k} × {x} = {kx}",
    punchline: "k × π is never a whole number",
  },
  brand: {lead: "odd", tail: "theorems"},
};
