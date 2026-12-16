import { dateKey, lastNDays, parseDateKey } from '../lib/date'
import { moodMeta } from '../lib/mood'
import { formatDuration } from '../lib/time'
import type { Entry, MoodScore, Review, Task, TimeBlock } from '../types'
import { Card, SectionTitle } from './ui'

export function TrendCard({
  today,
  moodByDate,
  entries,
  tasks,
  timeBlocks,
  reviews,
}: {
  today: string
  moodByDate: Map<string, { average: number; count: number }>
  entries: Entry[]
  tasks: Task[]
  timeBlocks: TimeBlock[]
  reviews: Review[]
}) {
  const days = lastNDays(today, 14)
  const daySet = new Set(days)

  const periodMoods = entries.filter(
    (entry) =>
      entry.kind === 'mood' &&
      entry.mood !== undefined &&
      daySet.has(entry.date),
  )
  const moodTotal = periodMoods.reduce(
    (sum, entry) => sum + (entry.mood ?? 0),
    0,
  )
  const moodAverage =
    periodMoods.length > 0 ? moodTotal / periodMoods.length : null
  const reviewCount = reviews.filter((review) => daySet.has(review.date)).length
  const completedCount = tasks.filter(
    (task) =>
      task.done &&
      task.completedAt !== undefined &&
      daySet.has(dateKey(new Date(task.completedAt))),
  ).length
  const planned = timeBlocks
    .filter((block) => daySet.has(block.date))
    .reduce((sum, block) => sum + block.minutes, 0)

  const parts: string[] = []
  if (moodAverage !== null) parts.push(`平均情绪 ${moodAverage.toFixed(1)} / 5`)
  if (reviewCount > 0) parts.push(`复盘 ${reviewCount} 天`)
  if (completedCount > 0) parts.push(`完成 ${completedCount} 件待办`)
  if (planned > 0) parts.push(`计划 ${formatDuration(planned)}`)

  return (
    <Card>
      <SectionTitle hint="最近两周">近 14 天</SectionTitle>

      <div
        className="flex h-20 items-end gap-1 border-b border-line"
        role="img"
        aria-label="近 14 天情绪变化"
      >
        {days.map((day) => {
          const mood = moodByDate.get(day)
          const meta = mood
            ? moodMeta(Math.round(mood.average) as MoodScore)
            : undefined
          const height = mood ? Math.max(8, (mood.average / 5) * 100) : 0
          const label = `${parseDateKey(day).getMonth() + 1}月${parseDateKey(day).getDate()}日`
          return (
            <div key={day} className="flex h-full flex-1 flex-col justify-end">
              <div
                className="w-full rounded-t-md"
                style={{
                  height: `${height}%`,
                  backgroundColor: mood ? meta?.color ?? '#d9cfbf' : 'transparent',
                }}
                title={
                  mood
                    ? `${label} · 平均情绪 ${mood.average.toFixed(1)}`
                    : `${label} · 没有情绪记录`
                }
              />
            </div>
          )
        })}
      </div>

      <div className="mt-1 flex gap-1">
        {days.map((day) => (
          <span
            key={day}
            className="flex-1 text-center text-[9px] leading-4 text-muted"
          >
            {parseDateKey(day).getDate()}
          </span>
        ))}
      </div>

      <p className="mt-3 text-sm leading-6 text-muted">
        {parts.length > 0 ? parts.join(' · ') : '这 14 天还没有足够的数据。'}
      </p>
    </Card>
  )
}
