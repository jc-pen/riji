import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export function useTodayData(today: string) {
  return useLiveQuery(async () => {
    const [
      entries,
      todayTasks,
      overdueTasks,
      timeBlocks,
      review,
      worries,
      plans,
      planLogs,
    ] = await Promise.all([
      db.entries.where('date').equals(today).sortBy('createdAt'),
      db.tasks.where('date').equals(today).sortBy('createdAt'),
      db.tasks.filter((task) => !task.done && task.date < today).toArray(),
      db.timeBlocks.where('date').equals(today).sortBy('startTime'),
      db.reviews.get(today),
      db.worries.filter((worry) => !worry.resolved).toArray(),
      db.plans.filter((plan) => plan.active).sortBy('createdAt'),
      db.planLogs.where('date').equals(today).toArray(),
    ])

    return {
      entries,
      todayTasks,
      overdueTasks,
      timeBlocks,
      review: review ?? null,
      worries,
      plans,
      planLogs,
    }
  }, [today])
}
