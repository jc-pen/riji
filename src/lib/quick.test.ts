import { describe, expect, it } from 'vitest'
import { parseQuickInput, stripQuickPrefix } from './quick'

describe('quick capture parsing', () => {
  it('routes exclamation marks to tasks and question marks to worries', () => {
    expect(parseQuickInput('! 买菜')).toEqual({ kind: 'task', text: '买菜' })
    expect(parseQuickInput('？ 房租怎么办')).toEqual({
      kind: 'worry',
      text: '房租怎么办',
    })
    expect(stripQuickPrefix('！写周报')).toBe('写周报')
  })

  it('turns a time range into a time block', () => {
    expect(parseQuickInput('写报告 9:00-10:30')).toEqual({
      kind: 'time',
      title: '写报告',
      startTime: '09:00',
      endTime: '10:30',
      minutes: 90,
    })
    expect(parseQuickInput('9:00-10:30 写周报')).toEqual({
      kind: 'time',
      title: '写周报',
      startTime: '09:00',
      endTime: '10:30',
      minutes: 90,
    })
  })

  it('falls back to a note for plain text', () => {
    expect(parseQuickInput('今天路上看到一个想法')).toEqual({
      kind: 'note',
      text: '今天路上看到一个想法',
    })
    expect(parseQuickInput('10:30-9:00 开会')).toEqual({
      kind: 'note',
      text: '10:30-9:00 开会',
    })
  })

  it('returns null for empty input', () => {
    expect(parseQuickInput('   ')).toBeNull()
    expect(parseQuickInput('!')).toBeNull()
  })
})
