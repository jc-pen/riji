import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  WEEKDAYS,
  formatDateShort,
  formatMonthTitle,
  getMonthGrid,
  monthKey,
  parseDateKey,
} from '../lib/date'
import { moodMeta } from '../lib/mood'
import type { MoodScore } from '../types'
import { Card, IconButton, SectionTitle } from './ui'

export function MonthCalendar({
  viewDate,
  selectedDate,
  today,
  moodByDate,
  reviewDates,
  onShiftMonth,
  onCurrentMonth,
  onSelectDate,
}: {
  viewDate: Date
  selectedDate: string | null
  today: string
  moodByDate: Map<string, { average: number; count: number }>
  reviewDates: Set<string>
  onShiftMonth: (delta: number) => void
  onCurrentMonth: () => void
  onSelectDate: (date: string) => void
}) {
  const grid = getMonthGrid(viewDate.getFullYear(), viewDate.getMonth())
  const isCurrentMonth = monthKey(viewDate) === monthKey(parseDateKey(today))

  return (
    <Card>
      <SectionTitle hint="点一天看当天记录">日历</SectionTitle>

      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <IconButton label="上个月" onClick={() => onShiftMonth(-1)}>
            <ChevronLeft size={18} />
          </IconButton>
          <h3 className="min-w-[112px] text-center font-serif text-lg font-semibold text-ink">
            {formatMonthTitle(viewDate)}
          </h3>
          <IconButton label="下个月" onClick={() => onShiftMonth(1)}>
            <ChevronRight size={18} />
          </IconButton>
        </div>
        {!isCurrentMonth && (
          <button
            type="button"
            onClick={onCurrentMonth}
            className="rounded-full px-2 py-1 text-[11px] font-medium text-teal hover:bg-teal-soft"
          >
            回到本月
          </button>
        )}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {grid.map((cell) => {
          const mood = cell.inMonth ? moodByDate.get(cell.key) : undefined
          const meta = mood
            ? moodMeta(Math.round(mood.average) as MoodScore)
            : undefined
          const hasReview = cell.inMonth && reviewDates.has(cell.key)
          const selected = selectedDate === cell.key
          const isToday = cell.key === today
          const ariaLabel = `${formatDateShort(cell.key)}${
            mood ? `，情绪平均 ${mood.average.toFixed(1)}` : ''
          }${hasReview ? '，已复盘' : ''}`

          return (
            <button
              key={cell.key}
              type="button"
              disabled={!cell.inMonth}
              aria-label={ariaLabel}
              aria-pressed={selected}
              onClick={() => onSelectDate(cell.key)}
              className={`flex h-12 flex-col items-center justify-center rounded-xl text-sm transition-colors ${
                !cell.inMonth
                  ? 'cursor-default text-muted/25'
                  : selected
                    ? 'bg-accent-soft text-ink ring-1 ring-accent/40'
                    : isToday
                      ? 'text-ink ring-1 ring-accent/40 hover:bg-accent-soft/60'
                      : 'text-ink hover:bg-[#f3ecdf]'
              }`}
            >
              <span>{cell.day}</span>
              <span className="mt-0.5 flex h-1.5 items-center gap-0.5">
                {mood && meta && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                )}
                {hasReview && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex items-center gap-4 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6f9372]" />
          情绪
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          已复盘
        </span>
      </div>
    </Card>
  )
}
