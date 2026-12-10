import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      refetchOnWindowFocus: true,
      retry: 1,
    },
    mutations: {
      networkMode: 'always',
    },
  },
});
