import Dexie, { type Table } from 'dexie'
import type {
  Entry,
  IfThenPlan,
  PlanLog,
  Review,
  SettingRow,
  Task,
  TimeBlock,
  Worry,
} from './types'

export class LifeDB extends Dexie {
  entries!: Table<Entry, string>
  tasks!: Table<Task, string>
  timeBlocks!: Table<TimeBlock, string>
  reviews!: Table<Review, string>
  plans!: Table<IfThenPlan, string>
  planLogs!: Table<PlanLog, string>
  worries!: Table<Worry, string>
  settings!: Table<SettingRow, string>

  constructor() {
    super('life-app')
    this.version(1).stores({
      entries: 'id, date, kind, createdAt',
      tasks: 'id, date, done, top3, dueDate, createdAt',
      timeBlocks: 'id, date, startTime, createdAt',
      reviews: 'date',
      plans: 'id, active, createdAt',
      planLogs: 'id, planId, date, createdAt',
      worries: 'id, date, resolved, createdAt',
      settings: 'key',
    })
  }
}

export const db = new LifeDB()
