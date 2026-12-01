import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import '@fontsource/andika/400.css';
import '@fontsource/andika/700.css';
import './index.css';
import App from './App.tsx';
import { queryClient } from './lib/queryClient';
import { startSyncTriggers } from './lib/sync';
import { useAuthStore } from './stores/authStore';

startSyncTriggers();
void useAuthStore.getState().bootstrap();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
