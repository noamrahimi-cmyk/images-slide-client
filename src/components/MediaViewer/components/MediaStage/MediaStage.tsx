// Local Interfaces
import { MediaStageProps } from './interfaces';

// Local Styles
import { StageFrame, StageRoot } from './MediaStage.style';

/** Layout only: previous control · fixed-ratio media frame · next control. */
export const MediaStage = ({ previous, next, children }: MediaStageProps) => (
  <StageRoot>
    {previous}
    <StageFrame>{children}</StageFrame>
    {next}
  </StageRoot>
);
