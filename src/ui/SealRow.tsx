// Earned technique seals in the coach header (ladder order). A seal earned while the panel is on
// screen is stamped in: big and rotated, then pressed down into place.
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { LADDER, TECHNIQUE_NAME } from '../engine/techniques/index.ts'
import type { TechniqueId } from '../engine/types.ts'
import { useStats } from '../state/statsStore.ts'
import { SPRING, useSprings } from './motion.ts'
import { SEAL } from './seals.ts'

const ORDER: TechniqueId[] = [...new Set(LADDER.map((r) => r.id))]

export function SealRow() {
  const techniques = useStats((s) => s.stats.techniques)
  const earned = ORDER.filter((id) => (techniques[id]?.uses ?? 0) > 0)
  // seals already shown (mutable set held for the component's life; updated after each render)
  const [known] = useState(() => new Set(earned))
  useEffect(() => {
    for (const id of earned) known.add(id)
  })
  const { t } = useSprings()
  if (earned.length === 0) return null
  return (
    <span className="coach-seals" aria-label={`Seals earned: ${earned.map((id) => TECHNIQUE_NAME[id]).join(', ')}`}>
      {earned.map((id) => {
        const fresh = !known.has(id)
        return (
          <motion.span
            key={id}
            className="coach-seal"
            title={TECHNIQUE_NAME[id]}
            aria-hidden
            initial={fresh ? { scale: 1.8, rotate: -18, opacity: 0 } : false}
            animate={{ scale: 1, rotate: -4, opacity: 1 }}
            transition={t(SPRING.digitIn)}
          >
            {SEAL[id]}
          </motion.span>
        )
      })}
    </span>
  )
}
