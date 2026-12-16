import { describe, expect, it } from 'vitest'
import type { BackupData } from '../types'
import { createBackup, parseBackupFile, validateBackup } from './backup'

const emptyData: BackupData = {
  entries: [],
  tasks: [],
  timeBlocks: [],
  reviews: [],
  plans: [],
  planLogs: [],
  worries: [],
  settings: [],
}

describe('backup helpers', () => {
  it('creates and parses a backup', () => {
    const backup = createBackup(emptyData, '2026-12-16T00:00:00.000Z')
    expect(backup.app).toBe('life-app')
    expect(backup.version).toBe(1)
    expect(parseBackupFile(JSON.stringify(backup))).toEqual(backup)
  })

  it('rejects invalid JSON and foreign files', () => {
    expect(() => parseBackupFile('not-json')).toThrow('不是有效的 JSON')
    expect(() => validateBackup({ app: 'other', version: 1, data: emptyData })).toThrow(
      '不是日迹的备份文件',
    )
  })

  it('rejects missing tables and bad entries', () => {
    expect(() =>
      validateBackup({
        app: 'life-app',
        version: 1,
        exportedAt: '2026-12-16T00:00:00.000Z',
        data: { ...emptyData, tasks: undefined },
      }),
    ).toThrow('data.tasks 不是数组')

    expect(() =>
      validateBackup({
        app: 'life-app',
        version: 1,
        exportedAt: '2026-12-16T00:00:00.000Z',
        data: {
          ...emptyData,
          entries: [
            {
              id: '1',
              date: '2026-12-16',
              kind: 'mood',
              text: '',
              mood: 9,
              createdAt: '2026-12-16T00:00:00.000Z',
            },
          ],
        },
      }),
    ).toThrow('entries[0].mood')
  })
})
