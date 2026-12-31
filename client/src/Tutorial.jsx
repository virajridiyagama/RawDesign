import { lang, tr } from './i18n.js'

const FILE = '/tutorial/paper-' + lang
export const Film = () => <video className="film" controls playsInline preload="none" poster={FILE + '.jpg'} src={FILE + '.mp4'} aria-label={tr('Paper එකක් හදන හැටි')} />

// The short film of a paper being made, for anyone who would rather watch than read.
export default function Tutorial({ close }) {
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()} onKeyDown={(e) => e.key === 'Escape' && close()}><div className="dialog big film-box" role="dialog" aria-modal="true" aria-label={tr('Paper එකක් හදන හැටි')}>
      <button className="shut" autoFocus onClick={close} aria-label={tr('වහන්න')}>✕</button>
      <h2>{tr('Paper එකක් හදන හැටි')}</h2>
      <Film />
      <ol>{[tr('ප්‍රශ්න text එක copy කරලා paste කරන්න. AI එකකින් හරි Word එකකින් හරි.'), tr('පන්තියේ නම දාලා මතක තියාගන්න.'), tr('පිළිතුරු බලන්න. Marking scheme එක ඉබේම හැදෙනවා.'), tr('අන්තිම check එක බලලා PDF එක ගන්න.')].map((x) => <li key={x}>{x}</li>)}</ol>
    </div></div>
  )
}
