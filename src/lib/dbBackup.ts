import { db } from '../db'
import type { BackupData, BackupFile } from '../types'
import { createBackup } from './backup'

export function emptyBackupData(): BackupData {
  return {
    entries: [],
    tasks: [],
    timeBlocks: [],
    reviews: [],
    plans: [],
    planLogs: [],
    worries: [],
    settings: [],
  }
}

export async function collectBackupData(): Promise<BackupData> {
  const [entries, tasks, timeBlocks, reviews, plans, planLogs, worries, settings] =
    await Promise.all([
      db.entries.toArray(),
      db.tasks.toArray(),
      db.timeBlocks.toArray(),
      db.reviews.toArray(),
      db.plans.toArray(),
      db.planLogs.toArray(),
      db.worries.toArray(),
      db.settings.toArray(),
    ])
  return { entries, tasks, timeBlocks, reviews, plans, planLogs, worries, settings }
}

export async function createBackupFromDb(): Promise<BackupFile> {
  return createBackup(await collectBackupData())
}

export async function replaceAllData(data: BackupData): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.entries,
      db.tasks,
      db.timeBlocks,
      db.reviews,
      db.plans,
      db.planLogs,
      db.worries,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.entries.clear(),
        db.tasks.clear(),
        db.timeBlocks.clear(),
        db.reviews.clear(),
        db.plans.clear(),
        db.planLogs.clear(),
        db.worries.clear(),
        db.settings.clear(),
      ])
      await db.entries.bulkAdd(data.entries)
      await db.tasks.bulkAdd(data.tasks)
      await db.timeBlocks.bulkAdd(data.timeBlocks)
      await db.reviews.bulkAdd(data.reviews)
      await db.plans.bulkAdd(data.plans)
      await db.planLogs.bulkAdd(data.planLogs)
      await db.worries.bulkAdd(data.worries)
      await db.settings.bulkAdd(data.settings)
    },
  )
}
