import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '../db'
import { readSettings } from '../lib/settings'
import type { AppSettings } from '../types'

export function useSettings(): AppSettings {
  const rows = useLiveQuery(() => db.settings.toArray(), [])
  return useMemo(() => readSettings(rows ?? []), [rows])
}
