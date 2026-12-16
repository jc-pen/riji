import { formatClockFromIso, formatDateLong } from '../lib/date'
import { moodAverage, moodMeta } from '../lib/mood'
import { formatClock, formatDuration } from '../lib/time'
import type { Entry, MoodScore, Task, TimeBlock, Worry } from '../types'
import { Card, Empty, SectionTitle } from './ui'

export function DaySummary({
  date,
  entries,
  tasks,
  timeBlocks,
  worries,
}: {
  date: string
  entries: Entry[]
  tasks: Task[]
  timeBlocks: TimeBlock[]
  worries: Worry[]
}) {
  const moodEntries = entries.filter((entry) => entry.kind === 'mood')
  const noteEntries = entries.filter((entry) => entry.kind === 'note')
  const average = moodAverage(moodEntries)
  const mood = average ? moodMeta(Math.round(average.average) as MoodScore) : undefined
  const doneTasks = tasks.filter((task) => task.done)
  const planned = timeBlocks.reduce((sum, block) => sum + block.minutes, 0)
  const actualBlocks = timeBlocks.filter((block) => block.actualMinutes !== undefined)
  const actual = actualBlocks.reduce(
    (sum, block) => sum + (block.actualMinutes ?? 0),
    0,
  )
  const hasData =
    entries.length > 0 || tasks.length > 0 || timeBlocks.length > 0 || worries.length > 0

  return (
    <Card>
      <SectionTitle hint="当天记录">{formatDateLong(date)}</SectionTitle>

      {!hasData ? (
        <Empty>这天没有记录。</Empty>
      ) : (
        <div className="space-y-4">
          {moodEntries.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-medium text-muted">情绪</h3>
              {average && (
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-lg"
                    style={{ backgroundColor: mood?.soft ?? '#f1eadf' }}
                    aria-hidden="true"
                  >
                    {mood?.emoji ?? '·'}
                  </span>
                  <span className="text-sm">
                    平均 {average.average.toFixed(1)} / 5
                  </span>
                  <span className="text-xs text-muted">{average.count} 次</span>
                </div>
              )}
              <div className="space-y-1">
                {moodEntries.map((entry) => (
                  <p key={entry.id} className="text-sm leading-6">
                    <span className="text-xs text-muted">
                      {formatClockFromIso(entry.createdAt)}
                    </span>
                    <span className="text-muted"> · </span>
                    {moodMeta(entry.mood)?.label ?? '情绪'}
                    {entry.text && (
                      <>
                        <span className="text-muted"> · </span>
                        {entry.text}
                      </>
                    )}
                  </p>
                ))}
              </div>
            </div>
          )}

          {noteEntries.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-medium text-muted">想法</h3>
              <div className="space-y-1">
                {noteEntries.map((entry) => (
                  <p key={entry.id} className="text-sm leading-6">
                    <span className="text-xs text-muted">
                      {formatClockFromIso(entry.createdAt)}
                    </span>
                    <span className="text-muted"> · </span>
                    {entry.text}
                  </p>
                ))}
              </div>
            </div>
          )}

          {tasks.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-medium text-muted">
                待办 · 完成 {doneTasks.length} / {tasks.length}
              </h3>
              <ul className="space-y-1">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className={`text-sm leading-6 ${
                      task.done ? 'text-muted line-through' : 'text-ink'
                    }`}
                  >
                    {task.done ? '✓ ' : '○ '}
                    {task.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {timeBlocks.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-medium text-muted">
                时间块 · 计划 {formatDuration(planned)}
                {actualBlocks.length > 0 && ` · 实际 ${formatDuration(actual)}`}
              </h3>
              <ul className="space-y-1">
                {[...timeBlocks]
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((block) => (
                    <li key={block.id} className="text-sm leading-6">
                      <span className="text-xs text-muted">
                        {formatClock(block.startTime)}–{formatClock(block.endTime)}
                      </span>
                      <span className="text-muted"> · </span>
                      {block.title}
                      {block.done && <span className="text-good"> 已完成</span>}
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {worries.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-xs font-medium text-muted">担忧</h3>
              <ul className="space-y-1">
                {worries.map((worry) => (
                  <li
                    key={worry.id}
                    className={`text-sm leading-6 ${
                      worry.resolved ? 'text-muted line-through' : 'text-ink'
                    }`}
                  >
                    {worry.text}
                    {worry.resolution === 'todo' && (
                      <span className="text-muted">（转成了待办）</span>
                    )}
                    {worry.resolution === 'letgo' && (
                      <span className="text-muted">（放下了）</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
