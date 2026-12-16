const pad2 = (value: number) => String(value).padStart(2, '0')

export const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

export function dateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(year, (month || 1) - 1, day || 1)
  date.setHours(0, 0, 0, 0)
  return date
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = parseDateKey(value)
  return dateKey(date) === value
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export function addDaysToKey(key: string, amount: number): string {
  return dateKey(addDays(parseDateKey(key), amount))
}

export function lastNDays(today: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => addDaysToKey(today, index - count + 1))
}

export function formatDateLong(key: string): string {
  const date = parseDateKey(key)
  return `${date.getMonth() + 1}月${date.getDate()}日 周${WEEKDAYS[(date.getDay() + 6) % 7]}`
}

export function formatDateShort(key: string): string {
  const date = parseDateKey(key)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function formatDateLabel(key: string, today: string): string {
  if (key === today) return '今天'
  if (key === addDaysToKey(today, -1)) return '昨天'
  return formatDateShort(key)
}

export function formatMonthTitle(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`
}

export function formatClockFromIso(iso: string): string {
  const date = new Date(iso)
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`
}

export interface CalendarDay {
  key: string
  day: number
  inMonth: boolean
  weekday: number
}

export function getMonthGrid(year: number, monthIndex: number): CalendarDay[] {
  const first = new Date(year, monthIndex, 1)
  const startOffset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(year, monthIndex, 1 - startOffset + index)
    return {
      key: dateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === monthIndex,
      weekday: date.getDay(),
    }
  })
}

export function formatDateTimeLabel(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '未知时间'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
