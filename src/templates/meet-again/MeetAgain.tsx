import React, {useMemo} from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {PoppinsFontFamily, loadPoppins} from "../../theme/fonts";
import {theme} from "../../theme/tokens";
import {Stage} from "../../primitives/Stage";
import {parseRatio, rationalProduct} from "../../core/ratio";
import {planMeetAgain} from "./plan";
import {frameState} from "./frameState";

loadPoppins("normal", {weights: ["400", "600"], subsets: ["latin"]});

export const MeetAgain: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const omega2 = 3.14;
  const ratio = parseRatio("3.14");
  const plan = useMemo(
    () => planMeetAgain("3.14", fps, durationInFrames / fps),
    [fps, durationInFrames],
  );
  const state = frameState(plan, frame);
  const {t, attempt, camera} = state;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: PoppinsFontFamily,
        textAlign: "center",
      }}
    >
      <Stage t={t} omega2={omega2} camera={camera} />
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
        If π were 3.14, we'd meet{" "}
        <span style={{color: theme.accent}}>again</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 396,
          left: 0,
          right: 0,
          color: theme.muted,
          fontSize: 36,
        }}
      >
        attempt {attempt}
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
        {attempt} × 3.14 = {rationalProduct(attempt, ratio)}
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
        <span style={{color: theme.accent}}>odd</span>theorems
      </div>
    </AbsoluteFill>
  );
};
