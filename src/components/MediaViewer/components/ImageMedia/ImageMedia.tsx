/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
// Local Hooks
import { useActiveImageSignals, useImageLoader } from './hooks';

// Local Components
import { MediaErrorPlaceholder } from '../MediaErrorPlaceholder';
import { MediaLoadingIndicator } from '../MediaLoadingIndicator';

// Local Interfaces
import { MediaRendererProps } from '../../interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../../constants';

// Local Styles
import { MediaImage } from './ImageMedia.style';

/**
 * One image post, buffered or displayed. The <img> is rendered only once the buffer grants a
 * download permit and stays mounted while the post is in the buffer, so the element that finished
 * loading IS the element that becomes visible (no second request, even with the HTTP cache off).
 */
export const ImageMedia = ({
  post,
  isActive,
  shouldLoad,
  onLoadStateChange,
  onReady,
  onError,
}: MediaRendererProps) => {
  const { status, attempt, handleLoad, handleError } = useImageLoader({
    postId: post.id,
    shouldLoad,
    onLoadStateChange,
  });
  useActiveImageSignals({ postId: post.id, isActive, status, onReady, onError });

  const isLoaded = status === MEDIA_LOAD_STATUS.LOADED;
  const isFailed = status === MEDIA_LOAD_STATUS.FAILED;

  return (
    <>
      {status !== MEDIA_LOAD_STATUS.IDLE && (
        <MediaImage
          key={attempt}
          src={post.mediaUrl}
          alt={post.title}
          aria-hidden={!isActive}
          decoding="async"
          fetchPriority={isActive ? 'high' : 'low'}
          draggable={false}
          isVisible={isActive && isLoaded}
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
      {isActive && !isLoaded && !isFailed && <MediaLoadingIndicator />}
      {isActive && isFailed && <MediaErrorPlaceholder title={post.title} />}
    </>
  );
};
