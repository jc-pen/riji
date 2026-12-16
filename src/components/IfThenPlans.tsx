import { Check, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { db } from '../db'
import { newId } from '../lib/id'
import type { IfThenPlan, PlanLog } from '../types'
import { useConfirm } from './Confirm'
import { useToast } from './Toast'
import {
  Button,
  Card,
  Empty,
  Field,
  IconButton,
  SectionTitle,
  inputClass,
} from './ui'

export function IfThenPlans({
  plans,
  logs,
  today,
}: {
  plans: IfThenPlan[]
  logs: PlanLog[]
  today: string
}) {
  const notify = useToast()
  const confirm = useConfirm()
  const [showForm, setShowForm] = useState(false)
  const [trigger, setTrigger] = useState('')
  const [action, setAction] = useState('')

  const doneSet = useMemo(
    () => new Set(logs.filter((log) => log.done).map((log) => log.planId)),
    [logs],
  )

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextTrigger = trigger.trim()
    const nextAction = action.trim()
    if (!nextTrigger || !nextAction) {
      notify('两边都写一下。', 'error')
      return
    }
    await db.plans.add({
      id: newId(),
      trigger: nextTrigger,
      action: nextAction,
      active: true,
      createdAt: new Date().toISOString(),
    })
    setTrigger('')
    setAction('')
    setShowForm(false)
    notify('计划已添加', 'success')
  }

  async function togglePlan(plan: IfThenPlan) {
    const logId = `${today}:${plan.id}`
    if (doneSet.has(plan.id)) {
      await db.planLogs.delete(logId)
    } else {
      await db.planLogs.put({
        id: logId,
        planId: plan.id,
        date: today,
        done: true,
        createdAt: new Date().toISOString(),
      })
    }
  }

  async function deletePlan(plan: IfThenPlan) {
    const ok = await confirm({
      title: '删除这条计划？',
      message: '它的打卡记录也会一起删掉。',
      confirmLabel: '删除',
      danger: true,
    })
    if (!ok) return
    await db.transaction('rw', db.plans, db.planLogs, async () => {
      await db.planLogs.where('planId').equals(plan.id).delete()
      await db.plans.delete(plan.id)
    })
    notify('计划已删除')
  }

  return (
    <Card>
      <SectionTitle hint="提前定好，省得每天靠意志力">如果…就…</SectionTitle>

      {plans.length === 0 ? (
        <Empty>
          还没有这样的计划。例：如果周一 9:00，就写报告 25 分钟。
        </Empty>
      ) : (
        <div className="space-y-2">
          {plans.map((plan) => {
            const done = doneSet.has(plan.id)
            return (
              <div
                key={plan.id}
                className="flex items-start gap-2.5 rounded-xl border border-line bg-white/60 p-3"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={done ? '取消今天的完成' : '标记今天已做'}
                  onClick={() => togglePlan(plan)}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    done
                      ? 'border-teal bg-teal text-white'
                      : 'border-line bg-white text-transparent hover:border-teal'
                  }`}
                >
                  <Check size={13} strokeWidth={3} />
                </button>
                <p
                  className={`min-w-0 flex-1 whitespace-pre-wrap break-words text-sm leading-6 ${
                    done ? 'text-muted line-through' : 'text-ink'
                  }`}
                >
                  <span className="text-muted">如果</span> {plan.trigger}
                  <span className="text-muted">，就</span> {plan.action}
                </p>
                <IconButton
                  label="删除计划"
                  onClick={() => deletePlan(plan)}
                >
                  <Trash2 size={15} />
                </IconButton>
              </div>
            )
          })}
        </div>
      )}

      {showForm ? (
        <form onSubmit={handleAdd} className="mt-3 space-y-2.5 rounded-xl border border-line bg-white/60 p-3">
          <Field label="如果（触发点）">
            <input
              className={inputClass}
              placeholder="周一 9:00 / 下班到家 / 想刷手机时"
              value={trigger}
              onChange={(event) => setTrigger(event.target.value)}
            />
          </Field>
          <Field label="就（动作）">
            <input
              className={inputClass}
              placeholder="先写 25 分钟 / 先洗澡 / 做 10 个深蹲"
              value={action}
              onChange={(event) => setAction(event.target.value)}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
              取消
            </Button>
            <Button type="submit" variant="primary" size="sm">
              保存
            </Button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal hover:underline"
        >
          <Plus size={14} />
          添加计划
        </button>
      )}
    </Card>
  )
}
