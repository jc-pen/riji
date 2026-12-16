import { useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { ConfirmProvider } from './components/Confirm'
import { ToastProvider } from './components/Toast'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'
import { TodayPage } from './pages/TodayPage'

export default function App() {
  const [tab, setTab] = useState<Tab>('today')

  return (
    <ToastProvider>
      <ConfirmProvider>
        <div className="min-h-dvh">
          <main
            className="mx-auto w-full max-w-2xl px-4 pt-5 sm:px-6"
            style={{ paddingBottom: 'calc(7rem + env(safe-area-inset-bottom))' }}
          >
            {tab === 'today' && <TodayPage />}
            {tab === 'history' && <HistoryPage />}
            {tab === 'settings' && <SettingsPage />}
          </main>
          <BottomNav tab={tab} onChange={setTab} />
        </div>
      </ConfirmProvider>
    </ToastProvider>
  )
}
