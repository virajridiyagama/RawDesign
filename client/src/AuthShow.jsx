// Moving pictures beside the login form: how a paper is made, and what else is here.
import { useState } from 'react'
import { tr } from './i18n.js'
import './auth.css'

const at = (d) => ({ '--d': d + 's' })
const pic = (name) => <img key={name} src={`/login/${name}.webp`} alt="" fetchPriority="low" decoding="async" />
const Tick = () => <svg className="ok" viewBox="0 0 20 20"><path d="M4 11l4 4 8-9" /></svg>
const Line = ({ d, className = '', children }) => <p className={'up ' + className} style={at(d)}>{children}</p>

const Make = () => (
  <div className="make">
    <div className="sheet raw">
      <Line d={0.2}>{tr('1. ශාක ආහාර නිපදවන ක්‍රියාවලිය කුමක්ද? (1) ශ්වසනය (2) ප්‍රභාසංශ්ලේෂණය')}</Line>
      <Line d={0.7}>{tr('2. ජලයේ රසායනික සූත්‍රය කුමක්ද?')} (1) H2O (2) CO2</Line>
      <Line d={1.2}>{tr('3. ආනත තලයේ වස්තුවට බලපාන බල ලකුණු කරන්න.')}</Line>
      <span className="press">{tr('Paper එක හදන්න')}</span>
      <svg className="hand" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" /></svg>
    </div>
    <div className="sheet paper">
      <Line d={2.9} className="top"><b>{tr('තෙවන වාර පරීක්ෂණය')}</b><br />{tr('10 ශ්‍රේණිය – විද්‍යාව')}</Line>
      <Line d={3.4}>{tr('1. ශාක ආහාර නිපදවන ක්‍රියාවලිය කුමක්ද?')}</Line>
      <Line d={3.7} className="opts"><span>{tr('(1) ශ්වසනය')}</span><span>{tr('(2) ප්‍රභාසංශ්ලේෂණය')}</span></Line>
      <Line d={4.2}>{tr('2. ජලයේ රසායනික සූත්‍රය කුමක්ද?')}</Line>
      <Line d={4.5} className="opts"><span>(1) H₂O</span><span>(2) CO₂</span></Line>
      <Line d={5}>{tr('3. ආනත තලයේ වස්තුවට බලපාන බල ලකුණු කරන්න.')}</Line>
      <svg className="figure" viewBox="0 0 200 84"><path pathLength="1" d="M20 74H180L180 20Z" /><path pathLength="1" d="M95 45l24-8 7 20-24 8z" /><path pathLength="1" d="M52 74q3-5 1-11" /></svg>
      <span className="files pop" style={at(6.9)}><b>PDF</b><b>Word</b></span>
    </div>
  </div>
)

const Auto = () => (
  <div className="auto">
    <div className="sheet asks">
      {[[tr('ශ්‍රේණිය'), '10'], [tr('පාඩම'), tr('ආලෝකය')], [tr('ප්‍රශ්න ගණන'), '20']].map(([name, value], i) => (
        <p key={name}>{name}<b className="pop" style={at(0.5 + i * 0.7)}>{value}</b></p>
      ))}
    </div>
    <div className="sheet rows">
      {[92, 74, 86, 64, 90, 78, 70].map((w, i) => <i key={i} className="up" style={{ ...at(2.6 + i * 0.3), '--w': w + '%' }}><b>{i + 1}</b><span /></i>)}
    </div>
  </div>
)

const Papers = () => <div className="papers">{['chem-cover', 'maths-a', 'phy-b'].map(pic)}</div>

const Typing = () => (
  <div className="typing"><div className="sheet">
    {[['prashna', 'ප්‍රශ්න'], ['paasala', 'පාසල'], ['vidhyaalaya', 'විද්‍යාලය'], ['amma', 'අම්ම']].map(([a, b], i) => (
      <p key={a}><span style={at(0.3 + i * 1.2)}>{a}</span><b className="up" style={at(1.1 + i * 1.2)}>{b}</b></p>
    ))}
  </div></div>
)

const ROWS = [[1, 2, 6, 3, 7, 9], [16, 13, 17, 8, 4, 10]]
const Covers = () => <div className="covers">{ROWS.map((row) => <div key={row[0]}>{[0, 1].map((k) => <span key={k}>{row.map((n) => pic('cover' + n))}</span>)}</div>)}</div>

const Marks = () => (
  <div className="marks"><div className="sheet">
    {[2, 4, 1, 3, 5].map((right, i) => (
      <p key={i}><b>{i + 1}</b>{[1, 2, 3, 4, 5].map((n) => <span key={n}>{n}{n === right && <i className="pop" style={at(0.5 + i * 0.55)}><Tick /></i>}</span>)}<em className="up" style={at(0.7 + i * 0.55)}>{tr('ලකුණු {0}', 2)}</em></p>
    ))}
    <p className="sum up" style={at(3.5)}><b>{tr('එකතුව')}</b><b>{tr('ලකුණු {0}', 10)}</b></p>
  </div></div>
)

// [picture, heading, words, seconds]
const SLIDES = [
  [Make, tr('ප්‍රශ්න paste කරන්න, paper එක හැදෙනවා'), tr('ChatGPT, Word, WhatsApp. ඕන තැනකින් ගත්ත text එක අංක, රූප සටහන් එක්ක A4 පිටුවකට එනවා.'), 9.5],
  [Auto, tr('ප්‍රශ්න බැංකුවෙන් ඉබේ හැදෙන paper'), tr('ශ්‍රේණිය, පාඩම, ප්‍රශ්න ගණන දෙන්න. ඔබේ බැංකුවෙන් paper එක හැදෙනවා.'), 7],
  [Papers, tr('A/L සහ O/L විලාසයේ templates'), tr('Physics, Chemistry, Combined Maths, වාර විභාග. එකක් තෝරලා ඔබේ ප්‍රශ්න දාන්න.'), 6],
  [Typing, tr('Singlish ගහන්න, සිංහලෙන් ලියවෙයි'), tr('සිංහල keyboard එකක් ඉගෙන ගන්න ඕන නැහැ.'), 7.5],
  [Covers, tr('Tute කවර සහ class posts'), tr('නම සහ විෂය දාන්න. Print කරන්න හෝ Facebook, WhatsApp වලට දාන්න ලෑස්තියි.'), 7],
  [Marks, tr('පිළිතුරු පත්‍රයත් එක්කම'), tr('නිවැරදි පිළිතුර ලකුණු කරන්න. Marking scheme එක paper එකත් එක්කම හැදෙනවා.'), 7],
]

export default function AuthShow() {
  const [now, setNow] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const on = (i) => (i === now ? 'on' : '')
  return (
    <section className={'auth-show' + (playing ? '' : ' held')} aria-roledescription="carousel" aria-label={tr('පහසුකම්')}>
      <div className="show-box" aria-hidden="true">{SLIDES.map(([Art], i) => <div key={i} className={'scene ' + on(i)}><Art /></div>)}</div>
      <div className="says">{SLIDES.map(([, title, text], i) => <div key={title} className={on(i)}><h2>{title}</h2><p>{text}</p></div>)}</div>
      <div className="steps">
        {SLIDES.map(([, title, , time], i) => (
          <button type="button" key={title} className={'step ' + (i < now ? 'past' : on(i))} style={{ '--time': time + 's' }} aria-label={`Slide ${i + 1}`} aria-current={i === now}
            onClick={() => setNow(i)} onAnimationEnd={() => setNow((i + 1) % SLIDES.length)}><i /></button>
        ))}
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? tr('නවත්වන්න') : tr('ධාවනය කරන්න')}</button>
      </div>
    </section>
  )
}
