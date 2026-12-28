import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      // Every read falls back to the copy on the phone, so it must run without a connection too.
      // The library's default waits for the internet and would leave the screen loading.
      networkMode: 'always',
      refetchOnWindowFocus: true,
      staleTime: 30_000,
      // Offline-first: never throw away cached data on error.
      gcTime: 1000 * 60 * 60 * 24,
    },
    mutations: { networkMode: 'always' },
  },
});
