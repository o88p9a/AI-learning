import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { ProgressProvider } from './components/ProgressContext'
import { localStorageBackend, ProgressStore } from './lib/progress'

const store = new ProgressStore(localStorageBackend())
const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <App />
    </ProgressProvider>
  </StrictMode>,
)
