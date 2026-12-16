import type { Entry, MoodScore } from '../types'

export interface MoodMeta {
  value: MoodScore
  label: string
  emoji: string
  color: string
  soft: string
}

export const MOODS: MoodMeta[] = [
  { value: 1, label: '很低落', emoji: '😞', color: '#B26A56', soft: '#F0DAD3' },
  { value: 2, label: '有点累', emoji: '😕', color: '#C08A53', soft: '#F3E2CE' },
  { value: 3, label: '还行', emoji: '😐', color: '#A69A5E', soft: '#EDE7D2' },
  { value: 4, label: '不错', emoji: '🙂', color: '#6F9372', soft: '#DDEBDD' },
  { value: 5, label: '很好', emoji: '😄', color: '#4D8579', soft: '#D6E9E3' },
]

export function moodMeta(score: MoodScore | undefined): MoodMeta | undefined {
  if (score === undefined) return undefined
  return MOODS.find((mood) => mood.value === score)
}

export interface MoodAverage {
  average: number
  count: number
}

export function moodAverage(entries: Entry[]): MoodAverage | null {
  const scores = entries
    .filter((entry) => entry.kind === 'mood' && entry.mood !== undefined)
    .map((entry) => entry.mood as MoodScore)
  if (scores.length === 0) return null
  const total = scores.reduce((sum, score) => sum + score, 0)
  return { average: total / scores.length, count: scores.length }
}
