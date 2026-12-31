import { tr } from './i18n.js'
import { useEffect, useState } from 'react'
import PaperArt from './PaperArt.jsx'
import SInput from './SInput.jsx'
import { Plans, Questions } from './site.jsx'
import Thumb from './Thumb.jsx'
import { Film } from './Tutorial.jsx'
import { LAYOUTS, PALETTES } from './templates.js'

const F = (title, subtitle, grade) => ({ title, subtitle, grade, name: tr('ගුරුවරයාගේ නම'), footer: tr('ඔබේ ආයතනය') })
const MATHS = F(tr('ගණිතය'), tr('ප්‍රශ්නෝත්තර සංග්‍රහය'), tr('11 ශ්‍රේණිය'))
const SCIENCE = F(tr('විද්‍යාව'), tr('ඒකක සටහන්'), tr('10 ශ්‍රේණිය'))
const SINHALA = F('සිංහල', tr('සාහිත්‍ය රසාස්වාදය'), tr('9 ශ්‍රේණිය'))
const CLASS = F(tr('නව පන්ති ආරම්භය'), tr('ලියාපදිංචිය දැන් විවෘතයි'), tr('6 ශ්‍රේණිය'))

const SLIDES = [
  {
    title: tr('විභාග පත්‍රය අද රෑම ඉවරයි'), text: tr('A/L සහ O/L විලාසයේ බහුවරණ, ව්‍යුහගත සහ රචනා පත්‍ර. භාග, වර්ගමූල, රූප සටහන් දාන්න, A4 පිටු ඉබේම හැදෙනවා. Word හෝ PDF විදිහට ගන්න.'),
    art: <PaperArt />,
  },
  {
    title: tr('Tute එකට ගැළපෙන කවරයක්'), text: tr('Template එකක් තෝරන්න. අකුරු, photo, හැඩතල ඇදලා ඕන තැනට තියන්න. Design දන්න කෙනෙක් හොයන්න ඕන නැහැ.'),
    art: <><Thumb kind="cover" template="botanic" color="jade" fields={SINHALA} /><Thumb kind="cover" template="aurora" color="violet" fields={MATHS} /><Thumb kind="cover" template="deco" color="graphite" fields={SCIENCE} /></>,
  },
  {
    title: tr('පන්තිය ගැන ලස්සනට කියන්න'), text: tr('Facebook සහ WhatsApp වලට හරියන post, story සහ YouTube thumbnail. පාට මාරු කරලා PNG එකක් විදිහට ගන්න.'),
    art: <><Thumb kind="post" template="papercut" color="plum" fields={CLASS} /><Thumb kind="post" template="halftone" color="midnight" fields={CLASS} /><Thumb kind="post" template="cubes" color="cobalt" fields={CLASS} /></>,
  },
]

function Slideshow({ onAuth }) {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [held, setHeld] = useState(false)
  const go = (i) => setAt((i + SLIDES.length) % SLIDES.length)

  useEffect(() => {
    if (!playing || held) return
    const t = setTimeout(() => setAt((at + 1) % SLIDES.length), 6500)
    return () => clearTimeout(t)
  }, [at, playing, held])

  return (
    <section className="hero" aria-roledescription="carousel" aria-label={tr('හැඳින්වීම')}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="inner slides">
        {SLIDES.map((s, i) => {
          const Title = i ? 'h2' : 'h1'
          return (
            <div key={s.title} className={'slide' + (i === at ? ' now' : '')} inert={i !== at}>
              <div>
                <Title>{s.title}</Title>
                <p>{s.text}</p>
                <button className="gold" onClick={() => onAuth('register')}>{tr('නොමිලේ පටන් ගන්න')}</button>
              </div>
              <div className="art">{s.art}</div>
            </div>
          )
        })}
      </div>
      <div className="inner controls">
        <button onClick={() => go(at - 1)} aria-label={tr('කලින් slide එක')}>←</button>
        {SLIDES.map((s, i) => <button key={s.title} className="dot" aria-label={`Slide ${i + 1}`} aria-current={i === at} onClick={() => go(i)} />)}
        <button onClick={() => go(at + 1)} aria-label={tr('ඊළඟ slide එක')}>→</button>
        <button onClick={() => setPlaying(!playing)}>{playing ? tr('නවත්වන්න') : tr('ධාවනය කරන්න')}</button>
      </div>
    </section>
  )
}

function TryTyping() {
  const [value, setValue] = useState('')
  return (
    <section className="inner try" id="typing">
      <div>
        <h2>{tr('Singlish ගහන්න, සිංහලෙන් ලියවෙයි')}</h2>
        <p>{tr('සිංහල keyboard එකක් ඉගෙන ගන්න ඕන නැහැ. වචනයක් ගහලා space ඔබන්න. පරණ FM font වලින් type කළ දේවලුත් Unicode කරගන්න පුළුවන්.')}</p>
      </div>
      <div className="sheet">
        <label>{tr('මෙතන ගහලා බලන්න')}
          <SInput value={value} onChange={setValue} placeholder="paasala" autoComplete="off" autoCapitalize="none" spellCheck={false} />
        </label>
        <p className="examples">{[['amma', 'අම්ම'], ['paasala', 'පාසල'], ['prashna', 'ප්‍රශ්න'], ['vidhyaalaya', 'විද්‍යාලය']].map(([a, b]) => <span key={a}>{a} <b>{b}</b></span>)}</p>
      </div>
    </section>
  )
}

function Gallery({ onAuth }) {
  const [kind, setKind] = useState('cover')
  const [color, setColor] = useState('')
  return (
    <section className="gallery" id="templates">
      <div className="inner">
        <h2>{tr('Templates {0}ක්, පාට {1}ක්', Object.keys(LAYOUTS).length, Object.keys(PALETTES).length)}</h2>
        <div className="row wrap gallery-tools">
          <button aria-pressed={kind === 'cover'} onClick={() => setKind('cover')}>{tr('Cover පිටු')}</button>
          <button aria-pressed={kind === 'post'} onClick={() => setKind('post')}>Post</button>
          <span className="row wrap swatches">
            {Object.entries(PALETTES).map(([k, [main]]) => <button key={k} aria-label={k} aria-pressed={color === k} className={'swatch' + (color === k ? ' on' : '')} style={{ background: main }} onClick={() => setColor(k)} />)}
          </span>
        </div>
        <div className="wall">
          {Object.entries(LAYOUTS).map(([k, [name]], i) => (
            <figure key={k}><Thumb kind={kind} template={k} color={color || Object.keys(PALETTES)[i % 12]} fields={[MATHS, SCIENCE, SINHALA][i % 3]} width={420} /><figcaption>{name}</figcaption></figure>
          ))}
        </div>
        <button className="primary" onClick={() => onAuth('register')}>{tr('මේවා use කරන්න')}</button>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="inner features" id="features">
      <h2>{tr('පහසුකම්')}</h2>
      <div>
        {[...SLIDES, { title: tr('Singlish ගහන්න, සිංහලෙන් ලියවෙයි'), text: tr('සිංහල keyboard එකක් ඉගෙන ගන්න ඕන නැහැ. වචනයක් ගහලා space ඔබන්න. පරණ FM font වලින් type කළ දේවලුත් Unicode කරගන්න පුළුවන්.') }].map((s) => <article className="card" key={s.title}><h3>{s.title}</h3><p>{s.text}</p></article>)}
      </div>
    </section>
  )
}

export default function Landing({ onAuth }) {
  // Arriving from another page with #features, #price and so on.
  useEffect(() => { const id = window.location.hash.slice(1); if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }) }, [])
  return (
    <div className="landing">
      <Slideshow onAuth={onAuth} />
      <section className="inner film-part" id="tutorial"><h2>{tr('Paper එකක් හදන හැටි')}</h2><p>{tr('විනාඩියකින් බලන්න: text එක paste කරන තැන ඉඳන් PDF එක වෙනකම්.')}</p><Film /></section>
      <Features />
      <TryTyping />
      <Gallery onAuth={onAuth} />
      <section className="inner price-part" id="price">
        <h2>{tr('මිල')}</h2>
        <Plans onAuth={onAuth} />
      </section>
      <section className="inner faq" id="faq">
        <h2>{tr('නිතර අහන ප්‍රශ්න')}</h2>
        <Questions />
      </section>
    </div>
  )
}
