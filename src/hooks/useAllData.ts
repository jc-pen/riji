import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export function useAllData() {
  return useLiveQuery(async () => {
    const [entries, tasks, timeBlocks, reviews, worries] = await Promise.all([
      db.entries.toArray(),
      db.tasks.toArray(),
      db.timeBlocks.toArray(),
      db.reviews.toArray(),
      db.worries.toArray(),
    ])
    return { entries, tasks, timeBlocks, reviews, worries }
  }, [])
}
