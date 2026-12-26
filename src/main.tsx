import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './styles.css'
import './shell.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Account } from './account/account'
import { AccountProvider } from './account/AccountContext'
import { accountConfig } from './account/config'
import { takeRedirect } from './account/redirect'
import { App } from './App'
import { ProgressProvider } from './components/ProgressContext'
import { localStorageBackend, ProgressStore } from './lib/progress'

// After an update, a tab that was open before asks for files that are gone. Loading the page again
// gets the new ones. Once a minute at most, so that a real outage ends in the error page.
const RELOADED = 'ai-learning:reloaded'
window.addEventListener('vite:preloadError', (event) => {
  if (!navigator.onLine) return
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < 60_000) return
    sessionStorage.setItem(RELOADED, String(Date.now()))
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

const store = new ProgressStore(localStorageBackend())
const config = accountConfig()
const account =
  config && new Account(store, () => import('./account/supabase').then(({ connect }) => connect(config)))
account?.start(takeRedirect())

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <AccountProvider account={account}>
        <App />
      </AccountProvider>
    </ProgressProvider>
  </StrictMode>,
)
