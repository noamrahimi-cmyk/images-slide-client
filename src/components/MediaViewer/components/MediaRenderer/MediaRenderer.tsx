// Local Interfaces
import { MediaRendererProps } from '../../interfaces';

// Local Constants
import { MEDIA_RENDERERS } from './constants';

/**
 * Strategy: picks the renderer registered for the post's media type.
 * Mount it with `key={post.id}`: each post keeps its own element for as long as it stays in the
 * buffer, and a new post never inherits another post's element or listeners.
 */
export const MediaRenderer = (props: MediaRendererProps) => {
  const Renderer = MEDIA_RENDERERS[props.post.mediaType];
  return <Renderer {...props} />;
};
