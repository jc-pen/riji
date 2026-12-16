import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, readSettings, settingsToRows } from './settings'

describe('settings helpers', () => {
  it('returns defaults when nothing is stored', () => {
    expect(readSettings([])).toEqual(DEFAULT_SETTINGS)
  })

  it('reads numeric settings and clamps bad values', () => {
    expect(
      readSettings([
        { key: 'dailyCapacityMinutes', value: '600' },
        { key: 'bufferMinutes', value: '20' },
        { key: 'lastBackupAt', value: '2026-12-16T00:00:00.000Z' },
      ]),
    ).toEqual({
      dailyCapacityMinutes: 600,
      bufferMinutes: 20,
      lastBackupAt: '2026-12-16T00:00:00.000Z',
    })

    expect(readSettings([{ key: 'dailyCapacityMinutes', value: 'abc' }])).toEqual(
      DEFAULT_SETTINGS,
    )
    expect(
      readSettings([{ key: 'dailyCapacityMinutes', value: '99999' }]).dailyCapacityMinutes,
    ).toBe(1440)
  })

  it('serializes settings into rows', () => {
    expect(
      settingsToRows({
        dailyCapacityMinutes: 540,
        bufferMinutes: 10,
        lastBackupAt: '2026-12-16T00:00:00.000Z',
      }),
    ).toEqual([
      { key: 'dailyCapacityMinutes', value: '540' },
      { key: 'bufferMinutes', value: '10' },
      { key: 'lastBackupAt', value: '2026-12-16T00:00:00.000Z' },
    ])
  })
})
