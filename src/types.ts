export type MoodScore = 1 | 2 | 3 | 4 | 5

export type EntryKind = 'mood' | 'note'

export interface Entry {
  id: string
  date: string
  kind: EntryKind
  text: string
  mood?: MoodScore
  createdAt: string
}

export interface Task {
  id: string
  date: string
  title: string
  done: boolean
  top3: boolean
  dueDate?: string
  createdAt: string
  completedAt?: string
}

export interface TimeBlock {
  id: string
  date: string
  title: string
  startTime: string
  endTime: string
  minutes: number
  actualMinutes?: number
  done: boolean
  createdAt: string
}

export interface Review {
  date: string
  wins: string
  drains: string
  learned: string
  tomorrow: string
  createdAt: string
  updatedAt: string
}

export interface IfThenPlan {
  id: string
  trigger: string
  action: string
  active: boolean
  createdAt: string
}

export interface PlanLog {
  id: string
  planId: string
  date: string
  done: boolean
  createdAt: string
}

export type WorryResolution = 'todo' | 'letgo'

export interface Worry {
  id: string
  date: string
  text: string
  resolved: boolean
  resolution?: WorryResolution
  createdAt: string
  resolvedAt?: string
}

export interface SettingRow {
  key: string
  value: string
}

export interface AppSettings {
  dailyCapacityMinutes: number
  bufferMinutes: number
  lastBackupAt?: string
}

export interface BackupData {
  entries: Entry[]
  tasks: Task[]
  timeBlocks: TimeBlock[]
  reviews: Review[]
  plans: IfThenPlan[]
  planLogs: PlanLog[]
  worries: Worry[]
  settings: SettingRow[]
}

export interface BackupFile {
  app: 'life-app'
  version: 1
  exportedAt: string
  data: BackupData
}
