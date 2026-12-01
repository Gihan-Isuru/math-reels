import {Composition} from "remotion";
import {MeetAgain} from "./templates/meet-again/MeetAgain";

export const Root = () => {
  return (
    <Composition
      id="pi-3-14"
      component={MeetAgain}
      durationInFrames={750}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        headline: "If π were 3.14, we'd meet again",
        counter: "attempt 1",
        formula: "e^{it} + e^{3.14it}",
        brandLead: "odd",
        brandTail: "theorems",
      }}
    />
  );
};
