// Renders hint text, turning **name** into <strong> (the technique name at level 2).
export function RichText({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return <>{parts.map((p, k) => (k % 2 === 1 ? <strong key={k}>{p}</strong> : p))}</>
}
