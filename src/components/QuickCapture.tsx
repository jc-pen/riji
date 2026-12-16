import { useMemo, useState, type FormEvent } from 'react'
import { db } from '../db'
import { newId } from '../lib/id'
import { parseQuickInput, previewQuickKind, stripQuickPrefix } from '../lib/quick'
import { blockMinutes, blocksOverlap, normalizeTime } from '../lib/time'
import type { MoodScore } from '../types'
import { MoodPicker } from './MoodPicker'
import { useToast } from './Toast'
import {
  Button,
  Card,
  Field,
  SectionTitle,
  inputClass,
  textareaClass,
} from './ui'

type CaptureKind = 'auto' | 'mood' | 'task' | 'time' | 'note' | 'worry'

const KIND_OPTIONS: Array<{ value: CaptureKind; label: string }> = [
  { value: 'auto', label: '自动' },
  { value: 'mood', label: '情绪' },
  { value: 'task', label: '待办' },
  { value: 'time', label: '时间' },
  { value: 'note', label: '想法' },
  { value: 'worry', label: '担忧' },
]

const RESULT_LABEL: Record<'note' | 'task' | 'worry' | 'time', string> = {
  note: '想法',
  task: '待办',
  worry: '担忧',
  time: '时间块',
}

const KIND_HINT: Record<CaptureKind, string> = {
  auto: '开头加 ! 待办、? 担忧；9:00-10:30 会自动变成时间块。',
  mood: '选一个最接近的，字可以之后再补。',
  task: '先写今天要做的；没做完的明天会进「遗留」。',
  time: '先排计划，做完再填实际用了多久。',
  note: '一句话也行。',
  worry: '先放在这里，晚点再决定。',
}

export function QuickCapture({ date }: { date: string }) {
  const notify = useToast()
  const [kind, setKind] = useState<CaptureKind>('auto')
  const [text, setText] = useState('')
  const [mood, setMood] = useState<MoodScore | undefined>()
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const detectedKind = useMemo(
    () => (kind === 'auto' && text.trim() ? previewQuickKind(text) : null),
    [kind, text],
  )

  async function addTimeBlock(title: string, rawStart: string, rawEnd: string): Promise<boolean> {
    const start = normalizeTime(rawStart)
    const end = normalizeTime(rawEnd)
    if (!start || !end) {
      setError('时间格式不对。')
      return false
    }
    const minutes = blockMinutes(start, end)
    if (minutes === null) {
      setError('结束时间要晚于开始时间。')
      return false
    }

    const existing = await db.timeBlocks.where('date').equals(date).toArray()
    const overlapping = existing.find((block) =>
      blocksOverlap(block, { startTime: start, endTime: end }),
    )

    await db.timeBlocks.add({
      id: newId(),
      date,
      title: title || '时间块',
      startTime: start,
      endTime: end,
      minutes,
      done: false,
      createdAt: new Date().toISOString(),
    })

    if (overlapping) {
      notify(`时间块已记下；和「${overlapping.title}」有重叠。`)
    } else {
      notify('时间块已记下', 'success')
    }
    return true
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = text.trim()
    const createdAt = new Date().toISOString()
    setError('')
    setBusy(true)

    try {
      if (kind === 'auto') {
        const result = parseQuickInput(trimmed)
        if (!result) {
          setError('写点内容再记。')
          return
        }
        if (result.kind === 'note') {
          await db.entries.add({
            id: newId(),
            date,
            kind: 'note',
            text: result.text,
            createdAt,
          })
          notify('已记在「想法」里', 'success')
        } else if (result.kind === 'task') {
          await db.tasks.add({
            id: newId(),
            date,
            title: result.text,
            done: false,
            top3: false,
            createdAt,
          })
          notify('已作为待办记下', 'success')
        } else if (result.kind === 'worry') {
          await db.worries.add({
            id: newId(),
            date,
            text: result.text,
            resolved: false,
            createdAt,
          })
          notify('已放进担忧清单', 'success')
        } else {
          const added = await addTimeBlock(result.title, result.startTime, result.endTime)
          if (added) setText('')
          return
        }
        setText('')
        return
      }

      if (kind === 'mood') {
        if (!mood) {
          setError('先选一个情绪。')
          return
        }
        await db.entries.add({
          id: newId(),
          date,
          kind: 'mood',
          text: trimmed,
          mood,
          createdAt,
        })
        setMood(undefined)
        setText('')
        notify('情绪已记下', 'success')
        return
      }

      if (kind === 'task') {
        const title = stripQuickPrefix(trimmed)
        if (!title) {
          setError('写一下要做什么。')
          return
        }
        await db.tasks.add({
          id: newId(),
          date,
          title,
          done: false,
          top3: false,
          dueDate: dueDate || undefined,
          createdAt,
        })
        setText('')
        setDueDate('')
        notify('待办已加入', 'success')
        return
      }

      if (kind === 'time') {
        const title = trimmed || '时间块'
        const added = await addTimeBlock(title, startTime, endTime)
        if (added) setText('')
        return
      }

      if (kind === 'worry') {
        const value = stripQuickPrefix(trimmed)
        if (!value) {
          setError('写下在担心什么。')
          return
        }
        await db.worries.add({
          id: newId(),
          date,
          text: value,
          resolved: false,
          createdAt,
        })
        setText('')
        notify('已放进担忧清单', 'success')
        return
      }

      if (!trimmed) {
        setError('写点内容再记。')
        return
      }
      await db.entries.add({
        id: newId(),
        date,
        kind: 'note',
        text: trimmed,
        createdAt,
      })
      setText('')
      notify('想法已记下', 'success')
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败，稍后再试。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <SectionTitle hint="点类型，或者直接写。程序会自己放到对应分区。">
        现在记一笔
      </SectionTitle>

      <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {KIND_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={kind === option.value}
            onClick={() => {
              setKind(option.value)
              setError('')
            }}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              kind === option.value
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line bg-white text-muted hover:border-accent/40'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {kind === 'mood' && (
        <div className="mb-3">
          <MoodPicker value={mood} onChange={setMood} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        {kind === 'auto' && (
          <textarea
            aria-label="快速记录"
            rows={2}
            className={textareaClass}
            placeholder="写一句…"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setError('')
            }}
          />
        )}

        {kind === 'mood' && (
          <input
            aria-label="情绪备注"
            className={inputClass}
            placeholder="想补一句？（可选）"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setError('')
            }}
          />
        )}

        {kind === 'task' && (
          <>
            <input
              aria-label="待办内容"
              className={inputClass}
              placeholder="要做什么？"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError('')
              }}
            />
            <Field label="截止日期（可选）">
              <input
                type="date"
                className={inputClass}
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </Field>
          </>
        )}

        {kind === 'time' && (
          <>
            <input
              aria-label="时间块标题"
              className={inputClass}
              placeholder="这段时间做什么？"
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError('')
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <Field label="开始">
                <input
                  type="time"
                  className={inputClass}
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                />
              </Field>
              <Field label="结束">
                <input
                  type="time"
                  className={inputClass}
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                />
              </Field>
            </div>
          </>
        )}

        {(kind === 'note' || kind === 'worry') && (
          <textarea
            aria-label={kind === 'note' ? '想法内容' : '担忧内容'}
            rows={2}
            className={textareaClass}
            placeholder={kind === 'note' ? '记一个想法…' : '把担心的事写出来，先放在这里…'}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setError('')
            }}
          />
        )}

        {kind === 'auto' && detectedKind && (
          <p className="text-xs text-teal">会记成：{RESULT_LABEL[detectedKind]}</p>
        )}

        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="flex-1 text-xs leading-5 text-muted">{KIND_HINT[kind]}</p>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? '保存中…' : '记下'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
