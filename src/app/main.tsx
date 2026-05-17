import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.tsx'
import { RouterProvider } from 'react-router'
import router from './routes.tsx';
import ErrorBoundary from './ErrorBoundary';
import '../i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
)
