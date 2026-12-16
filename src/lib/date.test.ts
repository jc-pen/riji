import { describe, expect, it } from 'vitest'
import {
  addDaysToKey,
  dateKey,
  formatDateLabel,
  formatDateLong,
  getMonthGrid,
  isValidDateKey,
  lastNDays,
  parseDateKey,
} from './date'

describe('date helpers', () => {
  it('formats a local date key', () => {
    expect(dateKey(new Date(2026, 11, 16))).toBe('2026-12-16')
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('parses dates back to midnight local time', () => {
    const date = parseDateKey('2026-12-16')
    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(11)
    expect(date.getDate()).toBe(16)
    expect(date.getHours()).toBe(0)
  })

  it('rejects impossible date keys', () => {
    expect(isValidDateKey('2026-02-30')).toBe(false)
    expect(isValidDateKey('2026-13-01')).toBe(false)
    expect(isValidDateKey('2026-12-16')).toBe(true)
  })

  it('adds days across month and year boundaries', () => {
    expect(addDaysToKey('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysToKey('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('returns the last N days including today', () => {
    expect(lastNDays('2026-12-16', 3)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
    ])
  })

  it('formats Chinese date labels', () => {
    expect(formatDateLong('2026-12-16')).toBe('12月16日 周三')
    expect(formatDateLabel('2026-12-15', '2026-12-16')).toBe('昨天')
  })

  it('builds a Monday-first month grid containing every day', () => {
    const grid = getMonthGrid(2026, 11)
    expect(grid.length % 7).toBe(0)
    expect(new Date(parseDateKey(grid[0].key)).getDay()).toBe(1)
    const keys = new Set(grid.map((cell) => cell.key))
    for (let day = 1; day <= 31; day += 1) {
      expect(keys.has(`2026-12-${String(day).padStart(2, '0')}`)).toBe(true)
    }
  })
})
