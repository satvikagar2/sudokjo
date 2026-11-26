// The coach's chips, pinned under the notes: Hint (primary, H) · Why? · How do I choose? · Check my work.
// While picking cells for "How do I choose?" they become Explain · Cancel.
import { askCheck, askChoose, askHint, askWhy, explainPicked } from '../state/coachActions.ts'
import { useCoach } from '../state/coachStore.ts'

type Props = { disabled: boolean; apply: boolean; whyDone: boolean }

export function CoachChips({ disabled, apply, whyDone }: Props) {
  const picking = useCoach((s) => s.picking)
  const picked = useCoach((s) => s.picked.length)
  if (picking)
    return (
      <div className="coach-chips" role="group" aria-label="Choosing cells">
        <button type="button" className="chip" data-primary onClick={explainPicked} disabled={picked === 0}>
          Explain{picked > 0 ? ` (${picked})` : ''}
        </button>
        <button type="button" className="chip" onClick={() => useCoach.getState().endPick()}>
          Cancel
        </button>
      </div>
    )
  return (
    <div className="coach-chips" role="group" aria-label="Ask the coach">
      <button type="button" className="chip" data-primary onClick={askHint} disabled={disabled}>
        {apply ? 'Apply' : 'Hint'} <span className="chip-key">H</span>
      </button>
      <button type="button" className="chip" onClick={askWhy} disabled={disabled || whyDone}>
        Why?
      </button>
      <button type="button" className="chip" onClick={askChoose} disabled={disabled}>
        How do I choose?
      </button>
      <button type="button" className="chip" onClick={askCheck} disabled={disabled}>
        Check my work
      </button>
    </div>
  )
}
