// TanStack
import { DefaultOptions } from '@tanstack/react-query';

/** id of the mount node in index.html */
export const ROOT_ELEMENT_ID = 'root';

/** Global React Query defaults (individual queries may override, e.g. the posts feed). */
export const QUERY_CLIENT_DEFAULTS: DefaultOptions = {
  queries: {
    staleTime: 5 * 60 * 1000,
    retry: 1,
  },
};
