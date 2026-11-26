// Coach text from engine markup (engine/markup.ts): board references and Sudoku terms become
// their own spans; **bold** (a technique introduced at level 2) becomes <strong>.
import { parseMarkup, placeSegments, segmentText } from '../engine/markup.ts'
import { useProgress } from '../state/progressStore.ts'
import { RichText } from './RichText.tsx'

export function CoachText({ markup }: { markup: string }) {
  const short = useProgress((s) => s.settings.shortNotation)
  const style = short ? 'short' : 'words'
  const placed = placeSegments(parseMarkup(markup), style)
  return placed.map(({ seg, start }, k) => {
    const text = segmentText(seg, style, start)
    if (seg.kind === 'text') return <RichText key={k} text={text} />
    if (seg.kind === 'term') return <span key={k} className="coach-term">{text}</span>
    return (
      <span key={k} className="coach-ref">
        {text}
      </span>
    )
  })
}
