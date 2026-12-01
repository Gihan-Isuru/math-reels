import React from "react";
import {AbsoluteFill} from "remotion";
import {PoppinsFontFamily, loadPoppins} from "../theme/fonts";
import {theme} from "../theme/tokens";

loadPoppins("normal", {weights: ["400", "600"], subsets: ["latin"]});

type IntroProps = {
  headline: string;
  counter: string;
  formula: string;
  brandLead: string;
  brandTail: string;
};

export const IntroLayout: React.FC<IntroProps> = ({
  headline,
  counter,
  formula,
  brandLead,
  brandTail,
}) => {
  const [plain, accent] = headline.includes("again")
    ? headline.split(/again/)
    : [headline, ""];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: PoppinsFontFamily,
        textAlign: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 306,
          left: 80,
          right: 80,
          fontSize: 56,
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        {plain}
        {accent !== undefined && (
          <span style={{color: theme.accent}}>again</span>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          top: 396,
          left: 0,
          right: 0,
          color: theme.muted,
          fontSize: 36,
          fontWeight: 400,
        }}
      >
        {counter}
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1318,
          fontSize: 46,
        }}
      >
        {formula}
      </div>

      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1418,
          color: theme.muted,
          fontSize: 34,
        }}
      >
        <span style={{color: theme.accent}}>{brandLead}</span>
        {brandTail}
      </div>
    </AbsoluteFill>
  );
};
