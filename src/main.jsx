import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary
      fallback={
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--void)', color: 'var(--text)', padding: '2rem', textAlign: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Something broke</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Please refresh the page.</p>
          </div>
        </main>
      }>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
