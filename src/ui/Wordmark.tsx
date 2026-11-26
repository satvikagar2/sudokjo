// "Sudokj" in Newsreader 700 + the speech-box icon as the final "o" (brand/README direction H).
import iconUrl from '../../brand/icon.svg'
import './Wordmark.css'

export function Wordmark() {
  return (
    <span className="wordmark" role="img" aria-label="Sudokjo">
      <span aria-hidden>Sudokj</span>
      <img className="wordmark-o" src={iconUrl} alt="" aria-hidden />
    </span>
  )
}
