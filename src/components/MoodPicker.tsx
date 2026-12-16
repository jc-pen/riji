import { MOODS } from '../lib/mood'
import type { MoodScore } from '../types'

export function MoodPicker({
  value,
  onChange,
}: {
  value: MoodScore | undefined
  onChange: (value: MoodScore) => void
}) {
  return (
    <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="选择情绪">
      {MOODS.map((mood) => {
        const active = value === mood.value
        return (
          <button
            key={mood.value}
            type="button"
            aria-pressed={active}
            aria-label={mood.label}
            onClick={() => onChange(mood.value)}
            className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] transition-colors ${
              active
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-line bg-white text-muted hover:border-accent/40'
            }`}
          >
            <span className="text-xl leading-none" aria-hidden="true">
              {mood.emoji}
            </span>
            <span className="leading-none">{mood.label}</span>
          </button>
        )
      })}
    </div>
  )
}
