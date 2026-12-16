import { describe, expect, it } from 'vitest'
import type { Entry } from '../types'
import { MOODS, moodAverage, moodMeta } from './mood'

function moodEntry(id: string, mood: 1 | 2 | 3 | 4 | 5): Entry {
  return {
    id,
    date: '2026-12-16',
    kind: 'mood',
    text: '',
    mood,
    createdAt: '2026-12-16T10:00:00.000Z',
  }
}

describe('mood helpers', () => {
  it('has five mood levels', () => {
    expect(MOODS).toHaveLength(5)
    expect(moodMeta(4)?.label).toBe('不错')
    expect(moodMeta(undefined)).toBeUndefined()
  })

  it('averages recorded mood entries', () => {
    expect(moodAverage([moodEntry('a', 1), moodEntry('b', 5)])).toEqual({
      average: 3,
      count: 2,
    })
    expect(moodAverage([])).toBeNull()
  })
})
