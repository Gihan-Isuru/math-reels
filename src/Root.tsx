import {NewComposition} from "./NewComposition";
import {Composition} from "remotion";
import {MeetAgain} from "./templates/meet-again/MeetAgain";
import {pi314, pi227} from "./reels";
import {MeetAgainSchema} from "./templates/meet-again/schema";

export const Root = () => {
  return (
    <>
      {[pi314, pi227].map((spec) => (
        <Composition
          key={spec.id}
          id={spec.id}
          component={MeetAgain}
          schema={MeetAgainSchema}
          calculateMetadata={({props}) => {
            const fps = props.pacing?.fps ?? 30;
            const seconds = props.pacing?.seconds ?? 25;
            return {durationInFrames: fps * seconds, fps};
          }}
          fps={30}
          durationInFrames={750}
          width={1080}
          height={1920}
          defaultProps={spec}
        />
      ))}
      <Composition
        id="NewComposition"
        component={NewComposition}
        durationInFrames={750}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
