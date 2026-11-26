import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Temporary Phase 2 route: /sudokjo/lab shows the direction studies (lazy, not in the main bundle).
const Lab = lazy(() => import('./lab/Lab.tsx').then((m) => ({ default: m.Lab })))
const isLab = /\/lab\/?$/.test(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isLab ? (
      <Suspense fallback={null}>
        <Lab />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
