import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DaySummary } from '../components/DaySummary'
import { MonthCalendar } from '../components/MonthCalendar'
import { ReviewCard } from '../components/ReviewCard'
import { TrendCard } from '../components/TrendCard'
import { useAllData } from '../hooks/useAllData'
import { useTodayKey } from '../hooks/useTodayKey'
import {
  formatDateShort,
  monthKey,
  parseDateKey,
} from '../lib/date'
import { moodMeta } from '../lib/mood'
import type { Review, Task } from '../types'
import {
  Card,
  Empty,
  PageHeader,
  SectionTitle,
  Skeleton,
  Tag,
  inputClass,
} from '../components/ui'

interface SearchItem {
  id: string
  date: string
  type: '情绪' | '想法' | '待办' | '复盘' | '担忧'
  text: string
  sortAt: string
}

const searchTypeTone: Record<
  SearchItem['type'],
  'neutral' | 'accent' | 'teal' | 'warn'
> = {
  情绪: 'accent',
  想法: 'neutral',
  待办: 'teal',
  复盘: 'accent',
  担忧: 'warn',
}

function firstOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function HistoryPage() {
  const today = useTodayKey()
  const data = useAllData()
  const [search, setSearch] = useState('')
  const [viewDate, setViewDate] = useState(() => firstOfMonth(parseDateKey(today)))
  const [selectedDate, setSelectedDate] = useState<string | null>(today)

  const moodByDate = useMemo(() => {
    const groups = new Map<string, { total: number; count: number }>()
    for (const entry of data?.entries ?? []) {
      if (entry.kind !== 'mood' || entry.mood === undefined) continue
      const previous = groups.get(entry.date) ?? { total: 0, count: 0 }
      groups.set(entry.date, {
        total: previous.total + entry.mood,
        count: previous.count + 1,
      })
    }
    return new Map(
      [...groups.entries()].map(([date, value]) => [
        date,
        { average: value.total / value.count, count: value.count },
      ]),
    )
  }, [data?.entries])

  const reviewDates = useMemo(
    () => new Set((data?.reviews ?? []).map((review) => review.date)),
    [data?.reviews],
  )

  const searchResults = useMemo<SearchItem[]>(() => {
    const query = search.trim().toLowerCase()
    if (!query || !data) return []
    const items: SearchItem[] = []

    for (const entry of data.entries) {
      const meta = moodMeta(entry.mood)
      const text =
        entry.kind === 'mood'
          ? `${meta?.label ?? '情绪'}${entry.text ? ` · ${entry.text}` : ''}`
          : entry.text
      if (!text || !text.toLowerCase().includes(query)) continue
      items.push({
        id: `entry-${entry.id}`,
        date: entry.date,
        type: entry.kind === 'mood' ? '情绪' : '想法',
        text,
        sortAt: entry.createdAt,
      })
    }

    for (const task of data.tasks) {
      const text = `${task.done ? '已完成：' : ''}${task.title}`
      if (!text.toLowerCase().includes(query)) continue
      items.push({
        id: `task-${task.id}`,
        date: task.date,
        type: '待办',
        text,
        sortAt: task.createdAt,
      })
    }

    for (const review of data.reviews) {
      const text = [review.wins, review.drains, review.learned, review.tomorrow]
        .filter(Boolean)
        .join(' / ')
      if (!text || !text.toLowerCase().includes(query)) continue
      items.push({
        id: `review-${review.date}`,
        date: review.date,
        type: '复盘',
        text,
        sortAt: review.updatedAt,
      })
    }

    for (const worry of data.worries) {
      const text = `${worry.text}${worry.resolved ? '（已处理）' : ''}`
      if (!text.toLowerCase().includes(query)) continue
      items.push({
        id: `worry-${worry.id}`,
        date: worry.date,
        type: '担忧',
        text,
        sortAt: worry.createdAt,
      })
    }

    return items
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.sortAt.localeCompare(a.sortAt),
      )
      .slice(0, 80)
  }, [search, data])

  if (!data) {
    return (
      <div className="space-y-4">
        <PageHeader
          eyebrow="日迹"
          title="回看"
          subtitle="挑一天，看看当时发生了什么。"
        />
        <Skeleton className="h-12" />
        <Skeleton className="h-80" />
      </div>
    )
  }

  const selectedInView = selectedDate
    ? monthKey(parseDateKey(selectedDate)) === monthKey(viewDate)
    : false
  const dayEntries = selectedDate
    ? data.entries.filter((entry) => entry.date === selectedDate)
    : []
  const dayTasks = selectedDate
    ? data.tasks.filter((task) => task.date === selectedDate)
    : []
  const dayTimeBlocks = selectedDate
    ? data.timeBlocks.filter((block) => block.date === selectedDate)
    : []
  const dayWorries = selectedDate
    ? data.worries.filter((worry) => worry.date === selectedDate)
    : []
  const dayReview: Review | null = selectedDate
    ? data.reviews.find((review) => review.date === selectedDate) ?? null
    : null
  const dayTaskList: Task[] = dayTasks

  function openDate(date: string) {
    const target = parseDateKey(date)
    setViewDate(firstOfMonth(target))
    setSelectedDate(date)
    setSearch('')
  }

  function shiftMonth(delta: number) {
    setViewDate(
      new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1),
    )
    setSelectedDate(null)
  }

  function currentMonth() {
    const base = parseDateKey(today)
    setViewDate(firstOfMonth(base))
    setSelectedDate(today)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="日迹"
        title="回看"
        subtitle="挑一天，看看当时发生了什么。"
      />

      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          aria-label="搜索记录"
          className={`${inputClass} pl-9 ${search ? 'pr-10' : ''}`}
          placeholder="搜索记录、待办、复盘…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {search && (
          <button
            type="button"
            aria-label="清除搜索"
            onClick={() => setSearch('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-[#f0e8db] hover:text-ink"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {search.trim() ? (
        <Card>
          <SectionTitle hint={`${searchResults.length} 条`}>搜索结果</SectionTitle>
          {searchResults.length === 0 ? (
            <Empty>没有找到相关内容。</Empty>
          ) : (
            <div className="space-y-2">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDate(item.date)}
                  className="w-full rounded-xl border border-line bg-white/60 p-3 text-left transition-colors hover:border-accent/40"
                >
                  <div className="flex items-center gap-2">
                    <Tag tone={searchTypeTone[item.type]}>{item.type}</Tag>
                    <span className="text-[11px] text-muted">
                      {formatDateShort(item.date)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink">
                    {item.text}
                  </p>
                </button>
              ))}
            </div>
          )}
        </Card>
      ) : (
        <>
          <MonthCalendar
            viewDate={viewDate}
            selectedDate={selectedDate}
            today={today}
            moodByDate={moodByDate}
            reviewDates={reviewDates}
            onShiftMonth={shiftMonth}
            onCurrentMonth={currentMonth}
            onSelectDate={setSelectedDate}
          />

          {selectedDate && selectedInView && (
            <>
              <DaySummary
                date={selectedDate}
                entries={dayEntries}
                tasks={dayTaskList}
                timeBlocks={dayTimeBlocks}
                worries={dayWorries}
              />
              <ReviewCard
                date={selectedDate}
                review={dayReview}
                tasks={dayTaskList}
              />
            </>
          )}

          <TrendCard
            today={today}
            moodByDate={moodByDate}
            entries={data.entries}
            tasks={data.tasks}
            timeBlocks={data.timeBlocks}
            reviews={data.reviews}
          />
        </>
      )}
    </div>
  )
}
