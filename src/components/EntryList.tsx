import { Trash2 } from 'lucide-react'
import { db } from '../db'
import { formatClockFromIso } from '../lib/date'
import { moodMeta } from '../lib/mood'
import type { Entry } from '../types'
import { useConfirm } from './Confirm'
import { useToast } from './Toast'
import { Card, Empty, IconButton, SectionTitle } from './ui'

export function EntryList({
  entries,
  kind,
}: {
  entries: Entry[]
  kind: 'mood' | 'note'
}) {
  const confirm = useConfirm()
  const notify = useToast()
  const items = entries.filter((entry) => entry.kind === kind)
  const isMood = kind === 'mood'

  async function handleDelete(entry: Entry) {
    const ok = await confirm({
      title: '删除这条记录？',
      message: isMood ? '这条情绪记录会从今天移走。' : '这条想法会从今天移走。',
      confirmLabel: '删除',
      danger: true,
    })
    if (!ok) return
    await db.entries.delete(entry.id)
    notify('记录已删除')
  }

  return (
    <Card>
      <SectionTitle hint={items.length > 0 ? `${items.length} 条` : undefined}>
        {isMood ? '情绪' : '想法'}
      </SectionTitle>

      {items.length === 0 ? (
        <Empty>
          {isMood
            ? '还没记今天的情绪。在上面选「情绪」，选一个最接近的。'
            : '随手记的想法会出现在这里。'}
        </Empty>
      ) : (
        <div className="space-y-2">
          {items.map((entry) => {
            const mood = moodMeta(entry.mood)
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-xl border border-line bg-white/60 p-3"
              >
                {isMood ? (
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg"
                    style={{ backgroundColor: mood?.soft ?? '#f1eadf' }}
                    aria-hidden="true"
                  >
                    {mood?.emoji ?? '·'}
                  </span>
                ) : (
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent/60" />
                )}

                <div className="min-w-0 flex-1">
                  {isMood ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      <span className="font-medium">
                        {mood?.label ?? '情绪'}
                      </span>
                      {entry.text && (
                        <>
                          <span className="text-muted"> · </span>
                          {entry.text}
                        </>
                      )}
                    </p>
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {entry.text}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-muted">
                    {formatClockFromIso(entry.createdAt)}
                  </p>
                </div>

                <IconButton
                  label="删除这条记录"
                  onClick={() => handleDelete(entry)}
                >
                  <Trash2 size={15} />
                </IconButton>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
