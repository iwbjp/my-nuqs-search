import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NuqsAdapter } from 'nuqs/adapters/react'
import { debounce } from 'nuqs'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NuqsAdapter
      defaultOptions={{
        limitUrlUpdates: debounce(500),
      }}
    >
      <App />
    </NuqsAdapter>
  </StrictMode>,
)
