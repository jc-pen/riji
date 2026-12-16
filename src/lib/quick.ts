import { normalizeTime, timeToMinutes } from './time'

export type QuickResult =
  | { kind: 'note'; text: string }
  | { kind: 'task'; text: string }
  | { kind: 'worry'; text: string }
  | { kind: 'time'; title: string; startTime: string; endTime: string; minutes: number }

const TIME_RANGE = /(\d{1,2}:\d{2})\s*(?:-|–|—|~|到|至)\s*(\d{1,2}:\d{2})/

export function stripQuickPrefix(raw: string): string {
  return raw.replace(/^\s*[!?！？]\s*/, '').trim()
}

export function parseQuickInput(raw: string): QuickResult | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const prefix = /^([!?！？])([\s\S]*)$/.exec(trimmed)
  if (prefix) {
    const text = prefix[2].trim()
    if (!text) return null
    return prefix[1] === '!' || prefix[1] === '！'
      ? { kind: 'task', text }
      : { kind: 'worry', text }
  }

  const timeMatch = TIME_RANGE.exec(trimmed)
  if (timeMatch) {
    const start = timeToMinutes(timeMatch[1])
    const end = timeToMinutes(timeMatch[2])
    const normalizedStart = normalizeTime(timeMatch[1])
    const normalizedEnd = normalizeTime(timeMatch[2])
    if (
      start !== null &&
      end !== null &&
      end > start &&
      normalizedStart &&
      normalizedEnd
    ) {
      const title =
        trimmed
          .replace(timeMatch[0], ' ')
          .replace(/^[\s\-–—~到至]+|[\s\-–—~到至]+$/g, '')
          .trim() || '时间块'
      return {
        kind: 'time',
        title,
        startTime: normalizedStart,
        endTime: normalizedEnd,
        minutes: end - start,
      }
    }
  }

  return { kind: 'note', text: trimmed }
}

export function previewQuickKind(raw: string): QuickResult['kind'] | null {
  return parseQuickInput(raw)?.kind ?? null
}
