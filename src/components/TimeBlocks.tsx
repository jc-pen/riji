import { Check, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { db } from '../db'
import {
  blocksOverlap,
  computeTimeLoad,
  formatClock,
  formatDuration,
} from '../lib/time'
import type { TimeBlock } from '../types'
import { useConfirm } from './Confirm'
import { useToast } from './Toast'
import { Card, Empty, IconButton, SectionTitle, Tag } from './ui'

function TimeBlockRow({
  block,
  overlap,
  onDelete,
}: {
  block: TimeBlock
  overlap: boolean
  onDelete: () => void
}) {
  const notify = useToast()
  const [actual, setActual] = useState(
    block.actualMinutes === undefined ? '' : String(block.actualMinutes),
  )

  useEffect(() => {
    setActual(block.actualMinutes === undefined ? '' : String(block.actualMinutes))
  }, [block.actualMinutes])

  async function toggleDone() {
    const nextDone = !block.done
    await db.timeBlocks.update(block.id, {
      done: nextDone,
      actualMinutes:
        nextDone && block.actualMinutes === undefined
          ? block.minutes
          : block.actualMinutes,
    })
  }

  async function commitActual() {
    const trimmed = actual.trim()
    if (trimmed === '') {
      if (block.actualMinutes !== undefined) {
        await db.timeBlocks.update(block.id, { actualMinutes: undefined })
      }
      return
    }
    const value = Number(trimmed)
    if (!Number.isFinite(value) || value < 0) {
      notify('实际时长要填非负数字。', 'error')
      setActual(
        block.actualMinutes === undefined ? '' : String(block.actualMinutes),
      )
      return
    }
    await db.timeBlocks.update(block.id, {
      actualMinutes: Math.round(value),
    })
  }

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-white/60 p-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={block.done}
        aria-label={block.done ? '恢复未完成' : '标记完成'}
        onClick={toggleDone}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
          block.done
            ? 'border-good bg-good text-white'
            : 'border-line bg-white text-transparent hover:border-good'
        }`}
      >
        <Check size={13} strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">
            {formatClock(block.startTime)} – {formatClock(block.endTime)}
          </span>
          <Tag>{formatDuration(block.minutes)}</Tag>
          {overlap && <Tag tone="warn">有重叠</Tag>}
        </div>
        <p
          className={`mt-1 whitespace-pre-wrap break-words text-sm leading-6 ${
            block.done ? 'text-muted line-through' : 'text-ink'
          }`}
        >
          {block.title}
        </p>
        <label className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
          实际
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={5}
            aria-label={`「${block.title}」实际用时（分钟）`}
            className="w-16 rounded-lg border border-line bg-white px-2 py-1 text-right text-xs text-ink outline-none focus:border-accent"
            placeholder="—"
            value={actual}
            onChange={(event) => setActual(event.target.value)}
            onBlur={() => void commitActual()}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
          />
          分钟
        </label>
      </div>

      <IconButton label="删除时间块" onClick={onDelete}>
        <Trash2 size={15} />
      </IconButton>
    </div>
  )
}

export function TimeBlocks({
  blocks,
  capacityMinutes,
  bufferMinutes,
}: {
  blocks: TimeBlock[]
  capacityMinutes: number
  bufferMinutes: number
}) {
  const confirm = useConfirm()
  const notify = useToast()
  const sorted = useMemo(
    () => [...blocks].sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [blocks],
  )

  const load = computeTimeLoad(sorted, capacityMinutes, bufferMinutes)
  const width = Math.min(
    100,
    Math.max(0, (load.effective / Math.max(1, capacityMinutes)) * 100),
  )

  const overlapIds = useMemo(() => {
    const ids = new Set<string>()
    for (let i = 0; i < sorted.length; i += 1) {
      for (let j = i + 1; j < sorted.length; j += 1) {
        if (blocksOverlap(sorted[i], sorted[j])) {
          ids.add(sorted[i].id)
          ids.add(sorted[j].id)
        }
      }
    }
    return ids
  }, [sorted])

  async function handleDelete(block: TimeBlock) {
    const ok = await confirm({
      title: '删除这段时间？',
      message: `「${block.title}」会从今天的时间块里删掉。`,
      confirmLabel: '删除',
      danger: true,
    })
    if (!ok) return
    await db.timeBlocks.delete(block.id)
    notify('时间块已删除')
  }

  return (
    <Card>
      <SectionTitle hint={`每日可用 ${formatDuration(capacityMinutes)}`}>
        时间块
      </SectionTitle>

      {sorted.length === 0 ? (
        <Empty>还没排时间。给重要的事留一段，其余先空着。</Empty>
      ) : (
        <>
          <div className="mb-3 rounded-xl border border-line bg-white/60 p-3">
            <div className="flex items-baseline justify-between gap-2 text-xs text-muted">
              <span>已排 {formatDuration(load.planned)}</span>
              <span className={load.slack < 0 ? 'text-danger' : 'text-teal'}>
                {load.slack >= 0
                  ? `余闲 ${formatDuration(load.slack)}`
                  : `超出 ${formatDuration(-load.slack)}`}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#efe7d9]">
              <div
                className={`h-full rounded-full ${load.slack < 0 ? 'bg-danger' : 'bg-teal'}`}
                style={{ width: `${width}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              每段后留 {bufferMinutes} 分钟缓冲，含缓冲占用{' '}
              {formatDuration(load.effective)}。
            </p>
          </div>

          <div className="space-y-2">
            {sorted.map((block) => (
              <TimeBlockRow
                key={block.id}
                block={block}
                overlap={overlapIds.has(block.id)}
                onDelete={() => handleDelete(block)}
              />
            ))}
          </div>
        </>
      )}
    </Card>
  )
}
