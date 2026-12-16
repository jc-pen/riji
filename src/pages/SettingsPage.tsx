import { Download, Smartphone, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useConfirm } from '../components/Confirm'
import { useToast } from '../components/Toast'
import {
  Button,
  Card,
  Field,
  PageHeader,
  SectionTitle,
  inputClass,
} from '../components/ui'
import { db } from '../db'
import { useSettings } from '../hooks/useSettings'
import { parseBackupFile } from '../lib/backup'
import {
  createBackupFromDb,
  emptyBackupData,
  replaceAllData,
} from '../lib/dbBackup'
import { dateKey, formatDateTimeLabel } from '../lib/date'
import { settingsToRows } from '../lib/settings'

export function SettingsPage() {
  const settings = useSettings()
  const confirm = useConfirm()
  const notify = useToast()
  const fileInput = useRef<HTMLInputElement>(null)

  const [capacityHours, setCapacityHours] = useState(
    String(settings.dailyCapacityMinutes / 60),
  )
  const [buffer, setBuffer] = useState(String(settings.bufferMinutes))
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)

  useEffect(() => {
    setCapacityHours(String(settings.dailyCapacityMinutes / 60))
    setBuffer(String(settings.bufferMinutes))
  }, [settings.dailyCapacityMinutes, settings.bufferMinutes])

  async function saveCapacity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const hours = Number(capacityHours)
    const bufferMinutes = Number(buffer)
    if (!Number.isFinite(hours) || hours < 0.5 || hours > 24) {
      notify('每日可用时间填 0.5 到 24 小时。', 'error')
      return
    }
    if (
      !Number.isFinite(bufferMinutes) ||
      bufferMinutes < 0 ||
      bufferMinutes > 180
    ) {
      notify('缓冲时间填 0 到 180 分钟。', 'error')
      return
    }
    await db.settings.bulkPut(
      settingsToRows({
        dailyCapacityMinutes: Math.round(hours * 60),
        bufferMinutes: Math.round(bufferMinutes),
      }),
    )
    notify('余闲设置已保存', 'success')
  }

  async function handleExport() {
    if (exporting) return
    setExporting(true)
    try {
      const backup = await createBackupFromDb()
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `life-app-${dateKey()}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      await db.settings.put({
        key: 'lastBackupAt',
        value: new Date().toISOString(),
      })
      notify('备份已导出', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : '导出失败，稍后再试。', 'error')
    } finally {
      setExporting(false)
    }
  }

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || importing) return
    setImporting(true)
    try {
      const text = await file.text()
      const backup = parseBackupFile(text)
      const { entries, tasks, timeBlocks, reviews, worries } = backup.data
      const ok = await confirm({
        title: '用这个备份覆盖当前数据？',
        message: (
          <>
            <p>备份时间：{formatDateTimeLabel(backup.exportedAt)}</p>
            <p className="mt-1">
              记录 {entries.length} 条、待办 {tasks.length} 条、时间块{' '}
              {timeBlocks.length} 段、复盘 {reviews.length} 天、担忧{' '}
              {worries.length} 条。
            </p>
            <p className="mt-1">导入后，当前数据会被替换。</p>
          </>
        ),
        confirmLabel: '覆盖并导入',
        danger: true,
      })
      if (!ok) return
      await replaceAllData(backup.data)
      await db.settings.put({
        key: 'lastBackupAt',
        value: backup.exportedAt,
      })
      notify('备份已导入', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : '导入失败，稍后再试。', 'error')
    } finally {
      setImporting(false)
    }
  }

  async function handleClear() {
    const ok = await confirm({
      title: '清空所有本地数据？',
      message: '记录、待办、时间块、复盘、计划和设置都会删掉。建议先导出备份。',
      confirmLabel: '清空',
      danger: true,
    })
    if (!ok) return
    await replaceAllData(emptyBackupData())
    notify('本地数据已清空')
  }

  const lastBackup = settings.lastBackupAt
    ? formatDateTimeLabel(settings.lastBackupAt)
    : null

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="日迹"
        title="设置"
        subtitle="余闲、备份，还有怎么把它装到手机上。"
      />

      <Card>
        <SectionTitle hint="把日程留出空，才装得下意外。">余闲设置</SectionTitle>
        <form onSubmit={saveCapacity} className="space-y-3">
          <Field label="每天最多排多少小时" hint="留一点空，不要排到 100%。">
            <input
              type="number"
              inputMode="decimal"
              min={0.5}
              max={24}
              step={0.5}
              className={inputClass}
              value={capacityHours}
              onChange={(event) => setCapacityHours(event.target.value)}
            />
          </Field>
          <Field label="每段时间后留多少分钟缓冲" hint="0 到 180 分钟。">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={180}
              step={5}
              className={inputClass}
              value={buffer}
              onChange={(event) => setBuffer(event.target.value)}
            />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              保存
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <SectionTitle hint="数据只在这个浏览器里">备份</SectionTitle>
        <p className="text-sm leading-6 text-muted">
          清缓存、换手机、浏览器清理都会让本地数据消失。建议每周导出一次。
        </p>
        <p className="mt-2 text-xs text-muted">
          {lastBackup ? `上次备份：${lastBackup}` : '还没有备份过'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => void handleExport()}
            disabled={exporting}
          >
            <Download size={14} />
            {exporting ? '导出中…' : '导出备份'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInput.current?.click()}
            disabled={importing}
          >
            <Upload size={14} />
            {importing ? '导入中…' : '导入备份'}
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(event) => void handleImportFile(event)}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle hint="部署后可以这样安装">装到手机</SectionTitle>
        <div className="space-y-2 text-sm leading-6 text-muted">
          <p>
            <span className="font-medium text-ink">iPhone / iPad：</span>
            用 Safari 打开网址，点分享按钮，选「添加到主屏幕」。
          </p>
          <p>
            <span className="font-medium text-ink">Android：</span>
            用 Chrome 打开网址，菜单里选「添加到主屏幕」或「安装应用」。
          </p>
        </div>
      </Card>

      <Card>
        <SectionTitle hint="先导出备份，再清空">数据管理</SectionTitle>
        <Button variant="ghost" size="sm" onClick={() => void handleClear()}>
          <Trash2 size={14} />
          清空所有本地数据
        </Button>
      </Card>

      <Card>
        <SectionTitle>关于</SectionTitle>
        <p className="text-sm leading-6 text-muted">
          日迹 0.1.0 · 每日记录、复盘、待办和时间块。
        </p>
        <p className="mt-1 text-xs leading-5 text-muted">
          参考《稀缺》里的余闲、缓冲、如果…就…和担忧外化。云同步和 AI
          整理还没做。
        </p>
      </Card>

      <p className="flex items-center justify-center gap-1.5 px-2 pb-2 text-[11px] text-muted">
        <Smartphone size={13} />
        第一版没有账号，也没有云同步
      </p>
    </div>
  )
}
