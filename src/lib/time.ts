const pad2 = (value: number) => String(value).padStart(2, '0')

export function timeToMinutes(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  return hours * 60 + minutes
}

export function normalizeTime(value: string): string | null {
  const minutes = timeToMinutes(value)
  if (minutes === null) return null
  return `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`
}

export function formatClock(value: string): string {
  const minutes = timeToMinutes(value)
  if (minutes === null) return value
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

export function blockMinutes(startTime: string, endTime: string): number | null {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  if (start === null || end === null) return null
  const diff = end - start
  return diff > 0 ? diff : null
}

export function formatDuration(minutes: number): string {
  const value = Math.max(0, Math.round(minutes))
  if (value < 60) return `${value} 分钟`
  const hours = Math.floor(value / 60)
  const rest = value % 60
  return rest === 0 ? `${hours} 小时` : `${hours} 小时 ${rest} 分钟`
}

export interface TimeLoad {
  planned: number
  effective: number
  slack: number
}

export function computeTimeLoad(
  blocks: Array<{ minutes: number }>,
  capacityMinutes: number,
  bufferMinutes: number,
): TimeLoad {
  const planned = blocks.reduce((sum, block) => sum + block.minutes, 0)
  const effective = planned + blocks.length * Math.max(0, bufferMinutes)
  return { planned, effective, slack: capacityMinutes - effective }
}

export function blocksOverlap(
  a: { startTime: string; endTime: string },
  b: { startTime: string; endTime: string },
): boolean {
  const aStart = timeToMinutes(a.startTime)
  const aEnd = timeToMinutes(a.endTime)
  const bStart = timeToMinutes(b.startTime)
  const bEnd = timeToMinutes(b.endTime)
  if (aStart === null || aEnd === null || bStart === null || bEnd === null) return false
  return aStart < bEnd && bStart < aEnd
}
