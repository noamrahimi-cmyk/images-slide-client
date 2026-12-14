// Local Hooks
import { useMediaViewer } from './hooks';

// Local Components
import {
  AutoplayControls,
  FeedStatus,
  MediaStage,
  NavigationButton,
  StageContent,
  Timeline,
} from './components';

// Local Interfaces
import { MediaViewerProps } from './interfaces';

// Local Constants
import { NAVIGATION_DIRECTION } from './constants';

// Local Styles
import { ViewerRoot } from './MediaViewer.style';

/**
 * Instagram-like viewer: one post at a time, index-based navigation, infinite feed, autoplay.
 * Composition only — all behavior lives in useMediaViewer.
 */
export const MediaViewer = (props: MediaViewerProps) => {
  const viewer = useMediaViewer(props);
  const { currentPost } = viewer;

  return (
    <ViewerRoot>
      <Timeline
        timestamp={currentPost?.timestamp}
        title={currentPost?.title}
        position={viewer.currentIndex + 1}
        loadedCount={viewer.loadedCount}
        rangeStart={viewer.firstLoadedTimestamp}
        rangeEnd={viewer.lastLoadedTimestamp}
      />
      <MediaStage
        previous={
          <NavigationButton
            direction={NAVIGATION_DIRECTION.PREVIOUS}
            isDisabled={!viewer.canGoPrevious}
            isPending={false}
            onClick={viewer.goPrevious}
          />
        }
        next={
          <NavigationButton
            direction={NAVIGATION_DIRECTION.NEXT}
            isDisabled={!viewer.canGoNext}
            isPending={viewer.isWaitingForNextPage && !viewer.isNextPageError}
            onClick={viewer.goNext}
          />
        }
      >
        <StageContent
          slots={viewer.mediaSlots}
          isPending={viewer.isPending}
          isInitialError={viewer.isInitialError}
          isRetrying={viewer.isFetching}
          onRetry={viewer.retry}
          onMediaLoadStateChange={viewer.onMediaLoadStateChange}
          onMediaReady={viewer.onMediaReady}
          onMediaEnded={viewer.onMediaEnded}
          onMediaError={viewer.onMediaError}
        />
      </MediaStage>
      <AutoplayControls
        isPlaying={viewer.isAutoplayEnabled}
        intervalMs={viewer.autoplayIntervalMs}
        isDisabled={!currentPost}
        onToggle={viewer.toggleAutoplay}
        onIntervalChange={viewer.setAutoplayIntervalMs}
      />
      <FeedStatus
        isFetchingNextPage={viewer.isFetchingNextPage}
        isNextPageError={viewer.isNextPageError}
        isPaused={viewer.isPaused}
        isEndOfFeed={viewer.isEndOfFeed}
        onRetry={viewer.retry}
      />
    </ViewerRoot>
  );
};
