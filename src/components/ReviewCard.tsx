import { useState } from 'react'
import { formatClockFromIso } from '../lib/date'
import type { Review, Task } from '../types'
import { ReviewModal } from './ReviewModal'
import { Button, Card, SectionTitle } from './ui'

const reviewFields: Array<{ key: keyof Review; label: string }> = [
  { key: 'wins', label: '做成了什么' },
  { key: 'drains', label: '消耗与补给' },
  { key: 'learned', label: '学到的一件事' },
  { key: 'tomorrow', label: '明天最重要' },
]

export function ReviewCard({
  date,
  review,
  tasks,
}: {
  date: string
  review: Review | null
  tasks: Task[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <SectionTitle hint={review ? '已复盘' : '约 3 分钟'}>每日复盘</SectionTitle>

      {review ? (
        <>
          <dl className="space-y-3">
            {reviewFields.map((field) => {
              const value = review[field.key]
              if (!value) return null
              return (
                <div key={field.key}>
                  <dt className="text-xs text-muted">{field.label}</dt>
                  <dd className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-6 text-ink">
                    {value}
                  </dd>
                </div>
              )
            })}
          </dl>
          {!review.wins && !review.drains && !review.learned && !review.tomorrow && (
            <p className="text-sm text-muted">这次没有写内容。</p>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted">
              {formatClockFromIso(review.updatedAt)} 更新
            </span>
            <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
              编辑复盘
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm leading-6 text-muted">
            用三分钟，给这一天收个尾。
          </p>
          <Button
            className="mt-3"
            size="sm"
            variant="primary"
            onClick={() => setOpen(true)}
          >
            开始复盘
          </Button>
        </>
      )}

      <ReviewModal
        open={open}
        date={date}
        review={review}
        tasks={tasks}
        onClose={() => setOpen(false)}
      />
    </Card>
  )
}
