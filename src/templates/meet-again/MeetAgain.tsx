import React, {useMemo} from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {PoppinsFontFamily, loadPoppins} from "../../theme/fonts";
import {theme} from "../../theme/tokens";
import {Stage} from "../../primitives/Stage";
import {parseRatio, rationalProduct} from "../../core/ratio";
import {planMeetAgain} from "./plan";
import {frameState} from "./frameState";
import type {MeetAgainSpec} from "./schema";

loadPoppins("normal", {weights: ["400", "600"], subsets: ["latin"]});

export const MeetAgain: React.FC<MeetAgainSpec> = (spec) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const ratio = parseRatio(spec.x);
  const omega2 = ratio.kind === "rational"
    ? Number(ratio.p) / Number(ratio.q)
    : ratio.value;
  const plan = useMemo(
    () => planMeetAgain(
      spec.x,
      fps,
      durationInFrames / fps,
      spec.pacing?.teachAttempts ?? 3,
      spec.pacing?.closeUps ?? 1,
    ),
    [spec.x, spec.pacing, fps, durationInFrames],
  );
  const state = frameState(plan, frame);
  const {t, attempt, camera, goldMix, beat, beatProgress} = state;
  const isIntro = beat === "intro";
  const isMeet = beat === "meet";
  const isOutro = beat === "outro";
  const meetProgress = isMeet ? beatProgress : 0;
  const labelOpacity = attempt <= 3 ? 1 : attempt <= 6 ? 0.5 : 0;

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
          inset: 0,
          opacity: 0.04,
          pointerEvents: "none",
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent 0, rgba(255,255,255,0.18) 1px, transparent 2px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.10) 0, transparent 1px, rgba(255,255,255,0.10) 2px)",
          backgroundSize: "3px 3px",
        }}
      />
      <Stage
        t={t}
        tEnd={plan.tEnd}
        omega2={omega2}
        camera={camera}
        goldMix={goldMix}
        meetProgress={meetProgress}
      />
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
        {spec.copy.headline.split(/(again)/).map((part, index) =>
          part === "again"
            ? <span key={index} style={{color: theme.accent}}>again</span>
            : <React.Fragment key={index}>{part}</React.Fragment>,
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
        }}
      >
        {isMeet || isOutro
          ? spec.copy.counterMet.replace("{k}", String(attempt))
          : spec.copy.counter.replace("{k}", String(attempt))}
      </div>
      {attempt <= 6 && (
        <>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 806,
              transform: "translate(70px, -48px)",
              color: theme.text,
              fontSize: 32,
              opacity: labelOpacity,
            }}
          >
            {spec.copy.tipLabel}
          </div>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 806,
              transform: "translate(70px, 18px)",
              color: theme.accent,
              fontSize: 32,
              opacity: labelOpacity,
            }}
          >
            {spec.copy.targetLabel}
          </div>
        </>
      )}
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1318,
          fontSize: 46,
        }}
      >
        {isIntro
          ? spec.copy.introFormula
          : isMeet || isOutro
            ? spec.copy.punchline
            : spec.copy.checkFormula
                .replace("{k}", String(attempt))
                .replace("{x}", spec.x)
                .replace("{kx}", rationalProduct(attempt, ratio))}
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
        <span style={{color: theme.accent}}>{spec.brand.lead}</span>{spec.brand.tail}
      </div>
    </AbsoluteFill>
  );
};
