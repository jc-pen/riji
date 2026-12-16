import { useEffect, useId, useState, type FormEvent } from 'react'
import { db } from '../db'
import { formatDateLong } from '../lib/date'
import { buildReviewPrefill } from '../lib/review'
import type { Review, Task } from '../types'
import { Modal } from './Modal'
import { useToast } from './Toast'
import { Button, Field, textareaClass } from './ui'

export function ReviewModal({
  open,
  date,
  review,
  tasks,
  onClose,
}: {
  open: boolean
  date: string
  review: Review | null
  tasks: Task[]
  onClose: () => void
}) {
  const notify = useToast()
  const formId = useId()
  const [wins, setWins] = useState('')
  const [drains, setDrains] = useState('')
  const [learned, setLearned] = useState('')
  const [tomorrow, setTomorrow] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (review) {
      setWins(review.wins)
      setDrains(review.drains)
      setLearned(review.learned)
      setTomorrow(review.tomorrow)
    } else {
      const prefill = buildReviewPrefill(tasks)
      setWins(prefill.wins)
      setDrains('')
      setLearned('')
      setTomorrow(prefill.tomorrow)
    }
    setError('')
  }, [open, date, review, tasks])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!wins.trim() && !drains.trim() && !learned.trim() && !tomorrow.trim()) {
      setError('至少写一句再保存。')
      return
    }
    setSaving(true)
    setError('')
    const now = new Date().toISOString()
    try {
      await db.reviews.put({
        date,
        wins: wins.trim(),
        drains: drains.trim(),
        learned: learned.trim(),
        tomorrow: tomorrow.trim(),
        createdAt: review?.createdAt ?? now,
        updatedAt: now,
      })
      notify('复盘已保存', 'success')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败，稍后再试。')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`每日复盘 · ${formatDateLong(date)}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button type="submit" form={formId} variant="primary" disabled={saving}>
            {saving ? '保存中…' : '保存复盘'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        <Field label="今天做成了什么？" hint="哪怕很小的事。">
          <textarea
            rows={3}
            className={textareaClass}
            placeholder="写完了报告 / 按时吃了饭 / 和很久没联系的朋友聊了聊"
            value={wins}
            onChange={(event) => setWins(event.target.value)}
          />
        </Field>
        <Field label="什么消耗了你，什么补充了能量？" hint="写一两个词也行。">
          <textarea
            rows={3}
            className={textareaClass}
            placeholder="消耗：开了一下午会。补充：午后的太阳。"
            value={drains}
            onChange={(event) => setDrains(event.target.value)}
          />
        </Field>
        <Field label="今天学到或发现的一件事？">
          <textarea
            rows={2}
            className={textareaClass}
            placeholder="可以跳过"
            value={learned}
            onChange={(event) => setLearned(event.target.value)}
          />
        </Field>
        <Field label="明天最重要的一件事？" hint="只写一件。">
          <textarea
            rows={2}
            className={textareaClass}
            placeholder="先写报告的第一段"
            value={tomorrow}
            onChange={(event) => setTomorrow(event.target.value)}
          />
        </Field>
        {error && (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
