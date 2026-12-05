import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import App from './App';
import './index.css';

const queryClient = new QueryClient();

/** Mounts the app with routing, server-state infrastructure, and toast announcements. */
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter><App /><Toaster position="top-center" richColors /></BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
