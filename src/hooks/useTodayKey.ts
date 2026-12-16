import { useEffect, useState } from 'react'
import { dateKey } from '../lib/date'

export function useTodayKey(): string {
  const [today, setToday] = useState(() => dateKey())

  useEffect(() => {
    const tick = () => setToday(dateKey())
    const timer = window.setInterval(tick, 30_000)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return today
}
