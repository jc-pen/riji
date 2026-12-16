import { db } from '../db'
import { formatDateLabel } from '../lib/date'
import { newId } from '../lib/id'
import type { Worry } from '../types'
import { useConfirm } from './Confirm'
import { useToast } from './Toast'
import { Card, Empty, SectionTitle } from './ui'

export function WorryList({
  worries,
  today,
}: {
  worries: Worry[]
  today: string
}) {
  const notify = useToast()
  const confirm = useConfirm()
  const sorted = [...worries].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date)
    return b.createdAt.localeCompare(a.createdAt)
  })

  async function convertToTask(worry: Worry) {
    const now = new Date().toISOString()
    await db.transaction('rw', db.tasks, db.worries, async () => {
      await db.tasks.add({
        id: newId(),
        date: today,
        title: worry.text,
        done: false,
        top3: false,
        createdAt: now,
      })
      await db.worries.update(worry.id, {
        resolved: true,
        resolution: 'todo',
        resolvedAt: now,
      })
    })
    notify('已转为今天的待办', 'success')
  }

  async function letGo(worry: Worry) {
    const ok = await confirm({
      title: '先放下这件事？',
      message: '它会从担忧清单里移走。想处理时，也可以再记回来。',
      confirmLabel: '放下',
    })
    if (!ok) return
    await db.worries.update(worry.id, {
      resolved: true,
      resolution: 'letgo',
      resolvedAt: new Date().toISOString(),
    })
    notify('已放下')
  }

  return (
    <Card>
      <SectionTitle hint="写下来，别让它一直占着脑子">担忧清单</SectionTitle>

      {sorted.length === 0 ? (
        <Empty>脑子里转的事，先写在这里。</Empty>
      ) : (
        <div className="space-y-2">
          {sorted.map((worry) => (
            <div
              key={worry.id}
              className="rounded-xl border border-line bg-white/60 p-3"
            >
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-ink">
                {worry.text}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted">
                  {formatDateLabel(worry.date, today)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => convertToTask(worry)}
                    className="rounded-full px-2 py-1 text-[11px] font-medium text-teal hover:bg-teal-soft"
                  >
                    转待办
                  </button>
                  <button
                    type="button"
                    onClick={() => letGo(worry)}
                    className="rounded-full px-2 py-1 text-[11px] font-medium text-muted hover:bg-[#f0e8db]"
                  >
                    放下
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
