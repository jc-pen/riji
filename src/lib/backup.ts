import type {
  BackupData,
  BackupFile,
  Entry,
  IfThenPlan,
  MoodScore,
  PlanLog,
  Review,
  SettingRow,
  Task,
  TimeBlock,
  Worry,
} from '../types'

export const BACKUP_APP = 'life-app'
export const BACKUP_VERSION = 1

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function expectArray(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${label} 不是数组`)
  return value
}

function requireString(record: Record<string, unknown>, key: string, label: string): string {
  const value = record[key]
  if (typeof value !== 'string') throw new Error(`${label}.${key} 不是字符串`)
  return value
}

function requireBoolean(record: Record<string, unknown>, key: string, label: string): boolean {
  const value = record[key]
  if (typeof value !== 'boolean') throw new Error(`${label}.${key} 不是布尔值`)
  return value
}

function requireNumber(record: Record<string, unknown>, key: string, label: string): number {
  const value = record[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label}.${key} 不是数字`)
  }
  return value
}

function optionalString(record: Record<string, unknown>, key: string, label: string): string | undefined {
  const value = record[key]
  if (value === undefined) return undefined
  if (typeof value !== 'string') throw new Error(`${label}.${key} 不是字符串`)
  return value
}

function optionalNumber(record: Record<string, unknown>, key: string, label: string): number | undefined {
  const value = record[key]
  if (value === undefined) return undefined
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label}.${key} 不是数字`)
  }
  return value
}

function requireRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) throw new Error(`${label} 不是对象`)
  return value
}

function validateEntries(value: unknown): Entry[] {
  return expectArray(value, 'data.entries').map((item, index) => {
    const label = `entries[${index}]`
    const record = requireRecord(item, label)
    const kind = requireString(record, 'kind', label)
    if (kind !== 'mood' && kind !== 'note') throw new Error(`${label}.kind 只能是 mood 或 note`)

    let mood: MoodScore | undefined
    if (record.mood !== undefined) {
      const raw = record.mood
      if (
        typeof raw !== 'number' ||
        !Number.isInteger(raw) ||
        raw < 1 ||
        raw > 5
      ) {
        throw new Error(`${label}.mood 只能是 1 到 5`)
      }
      mood = raw as MoodScore
    }

    return {
      id: requireString(record, 'id', label),
      date: requireString(record, 'date', label),
      kind,
      text: requireString(record, 'text', label),
      mood,
      createdAt: requireString(record, 'createdAt', label),
    }
  })
}

function validateTasks(value: unknown): Task[] {
  return expectArray(value, 'data.tasks').map((item, index) => {
    const label = `tasks[${index}]`
    const record = requireRecord(item, label)
    return {
      id: requireString(record, 'id', label),
      date: requireString(record, 'date', label),
      title: requireString(record, 'title', label),
      done: requireBoolean(record, 'done', label),
      top3: requireBoolean(record, 'top3', label),
      dueDate: optionalString(record, 'dueDate', label),
      createdAt: requireString(record, 'createdAt', label),
      completedAt: optionalString(record, 'completedAt', label),
    }
  })
}

function validateTimeBlocks(value: unknown): TimeBlock[] {
  return expectArray(value, 'data.timeBlocks').map((item, index) => {
    const label = `timeBlocks[${index}]`
    const record = requireRecord(item, label)
    return {
      id: requireString(record, 'id', label),
      date: requireString(record, 'date', label),
      title: requireString(record, 'title', label),
      startTime: requireString(record, 'startTime', label),
      endTime: requireString(record, 'endTime', label),
      minutes: requireNumber(record, 'minutes', label),
      actualMinutes: optionalNumber(record, 'actualMinutes', label),
      done: requireBoolean(record, 'done', label),
      createdAt: requireString(record, 'createdAt', label),
    }
  })
}

function validateReviews(value: unknown): Review[] {
  return expectArray(value, 'data.reviews').map((item, index) => {
    const label = `reviews[${index}]`
    const record = requireRecord(item, label)
    return {
      date: requireString(record, 'date', label),
      wins: requireString(record, 'wins', label),
      drains: requireString(record, 'drains', label),
      learned: requireString(record, 'learned', label),
      tomorrow: requireString(record, 'tomorrow', label),
      createdAt: requireString(record, 'createdAt', label),
      updatedAt: requireString(record, 'updatedAt', label),
    }
  })
}

function validatePlans(value: unknown): IfThenPlan[] {
  return expectArray(value, 'data.plans').map((item, index) => {
    const label = `plans[${index}]`
    const record = requireRecord(item, label)
    return {
      id: requireString(record, 'id', label),
      trigger: requireString(record, 'trigger', label),
      action: requireString(record, 'action', label),
      active: requireBoolean(record, 'active', label),
      createdAt: requireString(record, 'createdAt', label),
    }
  })
}

function validatePlanLogs(value: unknown): PlanLog[] {
  return expectArray(value, 'data.planLogs').map((item, index) => {
    const label = `planLogs[${index}]`
    const record = requireRecord(item, label)
    return {
      id: requireString(record, 'id', label),
      planId: requireString(record, 'planId', label),
      date: requireString(record, 'date', label),
      done: requireBoolean(record, 'done', label),
      createdAt: requireString(record, 'createdAt', label),
    }
  })
}

function validateWorries(value: unknown): Worry[] {
  return expectArray(value, 'data.worries').map((item, index) => {
    const label = `worries[${index}]`
    const record = requireRecord(item, label)
    const resolution = optionalString(record, 'resolution', label)
    if (resolution !== undefined && resolution !== 'todo' && resolution !== 'letgo') {
      throw new Error(`${label}.resolution 只能是 todo 或 letgo`)
    }
    return {
      id: requireString(record, 'id', label),
      date: requireString(record, 'date', label),
      text: requireString(record, 'text', label),
      resolved: requireBoolean(record, 'resolved', label),
      resolution,
      createdAt: requireString(record, 'createdAt', label),
      resolvedAt: optionalString(record, 'resolvedAt', label),
    }
  })
}

function validateSettings(value: unknown): SettingRow[] {
  return expectArray(value, 'data.settings').map((item, index) => {
    const label = `settings[${index}]`
    const record = requireRecord(item, label)
    return {
      key: requireString(record, 'key', label),
      value: requireString(record, 'value', label),
    }
  })
}

export function createBackup(data: BackupData, exportedAt: string = new Date().toISOString()): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt, data }
}

export function validateBackup(value: unknown): BackupFile {
  const record = requireRecord(value, '备份文件')
  if (record.app !== BACKUP_APP) throw new Error('不是日迹的备份文件')
  if (record.version !== BACKUP_VERSION) throw new Error('不支持的备份版本')
  const exportedAt = requireString(record, 'exportedAt', '备份文件')
  const data = requireRecord(record.data, 'data')

  const backup: BackupData = {
    entries: validateEntries(data.entries),
    tasks: validateTasks(data.tasks),
    timeBlocks: validateTimeBlocks(data.timeBlocks),
    reviews: validateReviews(data.reviews),
    plans: validatePlans(data.plans),
    planLogs: validatePlanLogs(data.planLogs),
    worries: validateWorries(data.worries),
    settings: validateSettings(data.settings),
  }

  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt, data: backup }
}

export function parseBackupFile(text: string): BackupFile {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    throw new Error('备份文件不是有效的 JSON')
  }
  return validateBackup(value)
}
