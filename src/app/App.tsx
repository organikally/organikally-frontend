import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { router } from './router';
import { ToastHost } from '@/components/ui/Toast';
import { useSession } from '@/stores/session';
import { useVisitFlow } from '@/stores/visitFlow';
import { syncEngine } from '@/lib/offline/sync';
import { queryClient } from '@/lib/queryClient';
import { registerServiceWorker } from '@/lib/offline/registerSW';

export function App() {
  const restore = useSession((s) => s.restore);
  const hydrateVisit = useVisitFlow((s) => s.hydrate);

  useEffect(() => {
    // On token expiry the sync loop hands off here: tear down the session
    // (queue preserved) so RequireAuth routes to /login.
    syncEngine.onAuthError(() => {
      void useSession.getState().sessionExpired();
    });
    // Sent work gets its real number and status from the server, so lists are read again.
    let lastSync = syncEngine.getState().lastSyncAt;
    const stopListening = syncEngine.subscribe(() => {
      const { lastSyncAt } = syncEngine.getState();
      if (lastSyncAt === lastSync) return;
      lastSync = lastSyncAt;
      void queryClient.invalidateQueries();
    });
    void restore();
    void hydrateVisit();
    syncEngine.start();
    void registerServiceWorker();
    return () => {
      stopListening();
      syncEngine.stop();
    };
  }, [restore, hydrateVisit]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ToastHost />
    </QueryClientProvider>
  );
}
