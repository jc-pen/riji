import type { AppSettings, SettingRow } from '../types'

export const DEFAULT_CAPACITY_MINUTES = 480
export const DEFAULT_BUFFER_MINUTES = 15

export const DEFAULT_SETTINGS: AppSettings = {
  dailyCapacityMinutes: DEFAULT_CAPACITY_MINUTES,
  bufferMinutes: DEFAULT_BUFFER_MINUTES,
}

function readNumber(
  value: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const parsed = value === undefined ? Number.NaN : Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(maximum, Math.max(minimum, parsed))
}

export function readSettings(rows: SettingRow[]): AppSettings {
  const values = new Map(rows.map((row) => [row.key, row.value]))
  const lastBackupAt = values.get('lastBackupAt')
  return {
    dailyCapacityMinutes: readNumber(
      values.get('dailyCapacityMinutes'),
      DEFAULT_SETTINGS.dailyCapacityMinutes,
      30,
      24 * 60,
    ),
    bufferMinutes: readNumber(
      values.get('bufferMinutes'),
      DEFAULT_SETTINGS.bufferMinutes,
      0,
      180,
    ),
    lastBackupAt: lastBackupAt || undefined,
  }
}

export function settingsToRows(settings: Partial<AppSettings>): SettingRow[] {
  const rows: SettingRow[] = []
  if (settings.dailyCapacityMinutes !== undefined) {
    rows.push({
      key: 'dailyCapacityMinutes',
      value: String(Math.round(settings.dailyCapacityMinutes)),
    })
  }
  if (settings.bufferMinutes !== undefined) {
    rows.push({
      key: 'bufferMinutes',
      value: String(Math.round(settings.bufferMinutes)),
    })
  }
  if (settings.lastBackupAt !== undefined) {
    rows.push({ key: 'lastBackupAt', value: settings.lastBackupAt })
  }
  return rows
}
