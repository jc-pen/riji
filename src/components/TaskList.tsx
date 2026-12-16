import { Check, Star, Trash2 } from 'lucide-react'
import { db } from '../db'
import {
  formatDateShort,
  isValidDateKey,
  parseDateKey,
} from '../lib/date'
import type { Task } from '../types'
import { useConfirm } from './Confirm'
import { useToast } from './Toast'
import { Card, Empty, IconButton, SectionTitle, Tag } from './ui'

type DueTone = 'neutral' | 'warn' | 'danger'

function dueInfo(task: Task, today: string): { label: string; tone: DueTone } | null {
  if (task.done || !task.dueDate || !isValidDateKey(task.dueDate)) return null
  if (task.dueDate === today) return { label: '今天到期', tone: 'warn' }
  if (task.dueDate < today) {
    const days = Math.round(
      (parseDateKey(today).getTime() - parseDateKey(task.dueDate).getTime()) /
        86_400_000,
    )
    return { label: `逾期 ${days} 天`, tone: 'danger' }
  }
  return { label: `${formatDateShort(task.dueDate)}到期`, tone: 'neutral' }
}

function TaskRow({
  task,
  today,
  showMove = false,
  onToggle,
  onStar,
  onDelete,
  onMove,
}: {
  task: Task
  today: string
  showMove?: boolean
  onToggle: () => void
  onStar?: () => void
  onDelete: () => void
  onMove?: () => void
}) {
  const due = dueInfo(task, today)

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-white/60 p-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.done ? '恢复未完成' : '标记完成'}
        onClick={onToggle}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
          task.done
            ? 'border-good bg-good text-white'
            : 'border-line bg-white text-transparent hover:border-good'
        }`}
      >
        <Check size={13} strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`whitespace-pre-wrap break-words text-sm leading-6 ${
            task.done ? 'text-muted line-through' : 'text-ink'
          }`}
        >
          {task.title}
        </p>
        {(due || showMove) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {showMove && (
              <Tag tone="neutral">{formatDateShort(task.date)} 留下</Tag>
            )}
            {due && <Tag tone={due.tone}>{due.label}</Tag>}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center">
        {!task.done && !showMove && onStar && (
          <IconButton
            label={task.top3 ? '取消重要' : '设为重要'}
            onClick={onStar}
          >
            <Star
              size={16}
              className={task.top3 ? 'text-accent' : ''}
              fill={task.top3 ? 'currentColor' : 'none'}
            />
          </IconButton>
        )}
        {showMove && onMove && (
          <button
            type="button"
            onClick={onMove}
            className="rounded-full px-2 py-1 text-[11px] font-medium text-teal hover:bg-teal-soft"
          >
            移到今天
          </button>
        )}
        <IconButton label="删除待办" onClick={onDelete}>
          <Trash2 size={15} />
        </IconButton>
      </div>
    </div>
  )
}

export function TaskList({
  date,
  tasks,
  inherited,
}: {
  date: string
  tasks: Task[]
  inherited: Task[]
}) {
  const confirm = useConfirm()
  const notify = useToast()

  const top3 = tasks.filter((task) => task.top3 && !task.done)
  const other = tasks.filter((task) => !task.top3 && !task.done)
  const completed = tasks.filter((task) => task.done)

  async function toggleDone(task: Task) {
    const nextDone = !task.done
    const updates: Partial<Task> = {
      done: nextDone,
      completedAt: nextDone ? new Date().toISOString() : undefined,
    }
    if (!nextDone && task.top3) {
      const otherTop3 = tasks.filter(
        (item) => item.top3 && !item.done && item.id !== task.id,
      )
      if (otherTop3.length >= 3) updates.top3 = false
    }
    await db.tasks.update(task.id, updates)
  }

  async function toggleTop3(task: Task) {
    if (task.done) return
    if (!task.top3 && top3.length >= 3) {
      notify('今天已经定了 3 件重要的事，其他先放后面。')
      return
    }
    await db.tasks.update(task.id, { top3: !task.top3 })
  }

  async function deleteTask(task: Task) {
    const ok = await confirm({
      title: '删除这条待办？',
      message: `「${task.title}」会从清单里删掉。`,
      confirmLabel: '删除',
      danger: true,
    })
    if (!ok) return
    await db.tasks.delete(task.id)
    notify('待办已删除')
  }

  async function moveToToday(task: Task) {
    await db.tasks.update(task.id, { date, top3: false, done: false })
    notify('已移到今天', 'success')
  }

  const nothingToday = tasks.length === 0 && inherited.length === 0

  return (
    <Card>
      <SectionTitle hint={top3.length === 3 ? '3/3 · 已排满' : `${top3.length}/3`}>
        今天最重要的 3 件
      </SectionTitle>

      {top3.length === 0 ? (
        <Empty>
          {nothingToday
            ? '今天还没有待办。在上面选「待办」写一条。'
            : '从下面的待办里挑 1–3 件重要的。'}
        </Empty>
      ) : (
        <div className="space-y-2">
          {top3.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              today={date}
              onToggle={() => toggleDone(task)}
              onStar={() => toggleTop3(task)}
              onDelete={() => deleteTask(task)}
            />
          ))}
        </div>
      )}

      {inherited.length > 0 && (
        <div className="mt-4">
          <h3 className="mb-2 text-xs font-medium text-muted">遗留</h3>
          <div className="space-y-2">
            {inherited.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={date}
                showMove
                onToggle={() => toggleDone(task)}
                onDelete={() => deleteTask(task)}
                onMove={() => moveToToday(task)}
              />
            ))}
          </div>
        </div>
      )}

      {other.length > 0 && (
        <div className="mt-4">
          <h3 className="mb-2 text-xs font-medium text-muted">其他待办</h3>
          <div className="space-y-2">
            {other.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={date}
                onToggle={() => toggleDone(task)}
                onStar={() => toggleTop3(task)}
                onDelete={() => deleteTask(task)}
              />
            ))}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-xs font-medium text-muted">
            已完成 {completed.length}
          </summary>
          <div className="mt-2 space-y-2">
            {completed.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={date}
                onToggle={() => toggleDone(task)}
                onDelete={() => deleteTask(task)}
              />
            ))}
          </div>
        </details>
      )}
    </Card>
  )
}
