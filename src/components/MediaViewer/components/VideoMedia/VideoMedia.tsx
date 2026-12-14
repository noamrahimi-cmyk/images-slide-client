// Local Hooks
import { useVideoPlayback } from './hooks';

// Local Components
import { MediaErrorPlaceholder } from '../MediaErrorPlaceholder';
import { MediaLoadingIndicator } from '../MediaLoadingIndicator';

// Local Interfaces
import { MediaRendererProps } from '../../interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../../constants';

// Local Styles
import { MediaVideo } from './VideoMedia.style';

/**
 * One video post, buffered (next) or displayed. Plays (muted, inline) whenever it is active,
 * regardless of autoplay. No native controls, no loop (`ended` must fire). The source is set
 * imperatively by the hook once the buffer grants a download permit.
 */
export const VideoMedia = ({
  post,
  isActive,
  shouldLoad,
  onLoadStateChange,
  onReady,
  onEnded,
  onError,
}: MediaRendererProps) => {
  const { videoRef, playbackStatus } = useVideoPlayback({
    src: post.mediaUrl,
    postId: post.id,
    isActive,
    shouldLoad,
    onLoadStateChange,
    onReady,
    onEnded,
    onError,
  });

  return (
    <>
      <MediaVideo
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        aria-label={post.title}
        aria-hidden={!isActive}
        isVisible={isActive && playbackStatus === MEDIA_LOAD_STATUS.LOADED}
      />
      {isActive && playbackStatus === MEDIA_LOAD_STATUS.LOADING && <MediaLoadingIndicator />}
      {isActive && playbackStatus === MEDIA_LOAD_STATUS.FAILED && (
        <MediaErrorPlaceholder title={post.title} />
      )}
    </>
  );
};
