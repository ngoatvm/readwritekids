import { QueryClient } from '@tanstack/react-query';

/** Server state (progress, consent). The app works offline, so failures fall back instead of retrying hard. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});
