// React
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// TanStack
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// MUI
import { ThemeProvider } from '@mui/material';

// MUI CSS
import CssBaseline from '@mui/material/CssBaseline';

// Constants
import { QUERY_CLIENT_DEFAULTS, ROOT_ELEMENT_ID } from '@/constants';

// Theme
import { theme } from '@/theme';

// Local Components
import { App } from './App';

const queryClient = new QueryClient({ defaultOptions: QUERY_CLIENT_DEFAULTS });

const rootElement = document.getElementById(ROOT_ELEMENT_ID);
if (!rootElement) throw new Error(`Mount node #${ROOT_ELEMENT_ID} not found in index.html`);

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
