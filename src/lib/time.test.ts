import { describe, expect, it } from 'vitest'
import {
  blockMinutes,
  blocksOverlap,
  computeTimeLoad,
  formatClock,
  formatDuration,
  normalizeTime,
  timeToMinutes,
} from './time'

describe('time helpers', () => {
  it('parses and normalizes clock values', () => {
    expect(timeToMinutes('9:05')).toBe(545)
    expect(timeToMinutes('24:00')).toBeNull()
    expect(timeToMinutes('09:75')).toBeNull()
    expect(normalizeTime('9:05')).toBe('09:05')
    expect(formatClock('09:05')).toBe('9:05')
  })

  it('calculates block duration only for a positive range', () => {
    expect(blockMinutes('09:00', '10:30')).toBe(90)
    expect(blockMinutes('10:30', '10:30')).toBeNull()
    expect(blockMinutes('10:00', '09:00')).toBeNull()
  })

  it('formats durations', () => {
    expect(formatDuration(0)).toBe('0 分钟')
    expect(formatDuration(59)).toBe('59 分钟')
    expect(formatDuration(60)).toBe('1 小时')
    expect(formatDuration(90)).toBe('1 小时 30 分钟')
  })

  it('computes planned time, buffer and slack', () => {
    expect(computeTimeLoad([{ minutes: 120 }, { minutes: 60 }], 480, 15)).toEqual({
      planned: 180,
      effective: 210,
      slack: 270,
    })
  })

  it('detects overlapping time blocks', () => {
    expect(
      blocksOverlap(
        { startTime: '09:00', endTime: '10:30' },
        { startTime: '10:00', endTime: '11:00' },
      ),
    ).toBe(true)
    expect(
      blocksOverlap(
        { startTime: '09:00', endTime: '10:30' },
        { startTime: '10:30', endTime: '11:00' },
      ),
    ).toBe(false)
  })
})
