import type { Task } from '../types'

export interface ReviewPrefill {
  wins: string
  tomorrow: string
}

export function buildReviewPrefill(tasks: Task[]): ReviewPrefill {
  const completed = tasks
    .filter((task) => task.done)
    .slice(0, 5)
    .map((task) => task.title)
  const important = tasks
    .filter((task) => !task.done && task.top3)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]
  const firstOpen = important ?? tasks.find((task) => !task.done)

  return {
    wins: completed.join('；'),
    tomorrow: firstOpen?.title ?? '',
  }
}
