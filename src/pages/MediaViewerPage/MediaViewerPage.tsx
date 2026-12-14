/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// React
import { useState } from 'react';

// MUI
import { Typography } from '@mui/material';

// Components
import { MediaViewer } from '@/components';

// Local Components
import { FeedModeToggle } from './components';

// Local Constants
import { DEFAULT_FEED_MODE, FEED_SOURCES, FeedMode, MEDIA_VIEWER_PAGE_TEXT } from './constants';

// Local Styles
import { PageHeader, PageRoot } from './MediaViewerPage.style';

/** Host page: picks the data source (all posts / images only) and injects it into the viewer. */
export const MediaViewerPage = () => {
  const [feedMode, setFeedMode] = useState<FeedMode>(DEFAULT_FEED_MODE);

  return (
    <PageRoot>
      <PageHeader>
        <Typography variant="h6" component="h1" color="text.secondary">
          {MEDIA_VIEWER_PAGE_TEXT.TITLE}
        </Typography>
        <FeedModeToggle value={feedMode} onChange={setFeedMode} />
      </PageHeader>
      {/* key: a different feed is a different posts array, so the viewer starts fresh
          (index 0, autoplay off, timers/preloads released) instead of keeping a stale index. */}
      <MediaViewer key={feedMode} source={FEED_SOURCES[feedMode]} />
    </PageRoot>
  );
};
