// /lab — three static direction studies. Pick one, record it in CLAUDE.md, then delete src/lab/.
import { useEffect, useState } from 'react'
import './Lab.css'
import { StudyDepth } from './StudyDepth.tsx'
import { StudyLacquer } from './StudyLacquer.tsx'
import { StudyMorning } from './StudyMorning.tsx'

const STUDIES = [
  { id: 'a', name: 'Lacquer & Paper', View: StudyLacquer },
  { id: 'b', name: 'Morning paper', View: StudyMorning },
  { id: 'c', name: 'Depth', View: StudyDepth },
] as const

type StudyId = (typeof STUDIES)[number]['id']

const fromHash = (): StudyId => {
  const h = window.location.hash.slice(1)
  return h === 'b' || h === 'c' ? h : 'a'
}

export function Lab() {
  const [id, setId] = useState<StudyId>(fromHash)

  useEffect(() => {
    const onHash = () => setId(fromHash())
    const onKey = (e: KeyboardEvent) => {
      const s = STUDIES[Number(e.key) - 1]
      if (s) window.location.hash = s.id
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const { View } = STUDIES.find((s) => s.id === id) ?? STUDIES[0]
  return (
    <>
      <View />
      <nav className="lab-nav" aria-label="Direction studies">
        {STUDIES.map((s, k) => (
          <a key={s.id} href={`#${s.id}`} aria-current={s.id === id ? 'page' : undefined}>
            <kbd>{k + 1}</kbd> {s.id.toUpperCase()} · {s.name}
          </a>
        ))}
      </nav>
    </>
  )
}
