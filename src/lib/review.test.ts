import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { buildReviewPrefill } from './review'

function task(partial: Partial<Task> & Pick<Task, 'id' | 'title'>): Task {
  return {
    date: '2026-12-16',
    done: false,
    top3: false,
    createdAt: '2026-12-16T09:00:00.000Z',
    ...partial,
  }
}

describe('review prefill', () => {
  it('uses completed tasks for wins and the first open important task for tomorrow', () => {
    const tasks = [
      task({ id: '1', title: '写报告', done: true }),
      task({ id: '2', title: '回邮件', done: true }),
      task({ id: '3', title: '看医生', top3: true }),
      task({ id: '4', title: '其他' }),
    ]
    expect(buildReviewPrefill(tasks)).toEqual({
      wins: '写报告；回邮件',
      tomorrow: '看医生',
    })
  })

  it('falls back to the first open task', () => {
    expect(buildReviewPrefill([task({ id: '1', title: '买菜' })])).toEqual({
      wins: '',
      tomorrow: '买菜',
    })
  })
})
