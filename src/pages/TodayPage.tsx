import { EntryList } from '../components/EntryList'
import { IfThenPlans } from '../components/IfThenPlans'
import { QuickCapture } from '../components/QuickCapture'
import { ReviewCard } from '../components/ReviewCard'
import { TaskList } from '../components/TaskList'
import { TimeBlocks } from '../components/TimeBlocks'
import { WorryList } from '../components/WorryList'
import { PageHeader, Skeleton } from '../components/ui'
import { useSettings } from '../hooks/useSettings'
import { useTodayData } from '../hooks/useTodayData'
import { useTodayKey } from '../hooks/useTodayKey'
import { formatDateLong } from '../lib/date'

export function TodayPage() {
  const today = useTodayKey()
  const settings = useSettings()
  const data = useTodayData(today)

  if (!data) {
    return (
      <div className="space-y-4">
        <PageHeader
          eyebrow="日迹"
          title={formatDateLong(today)}
          subtitle="今天不用排满，留一点空。"
        />
        <Skeleton className="h-56" />
        <Skeleton className="h-32" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="日迹"
        title={formatDateLong(today)}
        subtitle="今天不用排满，留一点空。"
      />

      <QuickCapture date={today} />

      <EntryList entries={data.entries} kind="mood" />

      <TaskList
        date={today}
        tasks={data.todayTasks}
        inherited={data.overdueTasks}
      />

      <TimeBlocks
        blocks={data.timeBlocks}
        capacityMinutes={settings.dailyCapacityMinutes}
        bufferMinutes={settings.bufferMinutes}
      />

      <IfThenPlans plans={data.plans} logs={data.planLogs} today={today} />

      <WorryList worries={data.worries} today={today} />

      <EntryList entries={data.entries} kind="note" />

      <ReviewCard
        date={today}
        review={data.review}
        tasks={data.todayTasks}
      />

      <p className="px-2 pb-2 text-center text-[11px] leading-5 text-muted">
        数据只保存在这台设备的浏览器里，记得在「设置」里导出备份。
      </p>
    </div>
  )
}
