import { useEffect, useRef, useState } from 'react'
import { lang as siteLang, tr } from './i18n.js'
import { Ico } from './studio/shapes.jsx'

const WHY = {
  'not-allowed': tr('Mic එකට අවසර නැහැ. Browser එකේ address bar එක ළඟ තියෙන අයිකනයෙන් Microphone එකට Allow දෙන්න.'),
  'audio-capture': tr('Mic එකක් හම්බුණේ නැහැ. Mic එක හයි කරලා ආයෙත් බලන්න.'),
  network: tr('Voice typing වලට internet ඕන. Connection එක බලන්න.'),
  'language-not-supported': tr('මේ browser එකේ මේ භාෂාවට voice typing නැහැ. Google Chrome එකෙන් බලන්න.'),
}
WHY['service-not-allowed'] = WHY['not-allowed']

// Puts spoken words where the caret is. The space at the end stops SInput from
// reading a spoken English word as Singlish when the box is left.
function write(el, words) {
  const at = el.selectionStart
  const gap = at && !/\s/.test(el.value[at - 1]) ? ' ' : ''
  el.setRangeText(gap + words + (/^\s/.test(el.value.slice(el.selectionEnd)) ? '' : ' '), at, el.selectionEnd, 'end')
  const caret = el.selectionStart
  el.dispatchEvent(new Event('input', { bubbles: true }))
  requestAnimationFrame(() => el.isConnected && el.setSelectionRange(caret, caret))
}

// getField gives the text box to write in, or null when there is none.
export default function VoiceBar({ getField, startLang }) {
  const [on, setOn] = useState(false)
  const [heard, setHeard] = useState('')
  const [problem, setProblem] = useState('')
  const [language, setLanguage] = useState(startLang)
  const mic = useRef(null)
  const field = useRef(getField)
  useEffect(() => { field.current = getField })

  const stop = (why = '') => {
    const m = mic.current
    mic.current = null
    m?.stop()
    setOn(false); setHeard(''); setProblem(why)
  }
  useEffect(() => () => { const m = mic.current; mic.current = null; m?.abort() }, [])

  const start = (speak) => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!window.isSecureContext) return setProblem(tr('Mic එක වැඩ කරන්නේ https site එකක හරි මේ computer එකේ localhost එකෙන් හරි විතරයි.'))
    if (!Speech) return setProblem(tr('මේ browser එකේ voice typing නැහැ. Google Chrome එකෙන් බලන්න.'))
    if (!field.current()) return setProblem(tr('මුලින් අකුරු ලියන කොටුවක් ඔබන්න.'))
    const m = new Speech()
    m.lang = speak === 'si' ? 'si-LK' : 'en-US'
    m.interimResults = true
    // Android repeats words in continuous mode, so there it listens one sentence at a time.
    m.continuous = !/Android/i.test(navigator.userAgent)
    let written = 0 // results of this session already put on the paper
    let quiet = 0
    m.onstart = () => { written = 0 }
    m.onresult = (e) => {
      if (mic.current !== m) return
      quiet = 0
      let live = ''
      for (let i = written; i < e.results.length; i++) {
        const words = e.results[i][0].transcript.trim()
        if (!e.results[i].isFinal) { live += words + ' '; continue }
        written = i + 1
        const el = words && field.current()
        if (el) write(el, words)
        else if (words) return stop(tr('මුලින් අකුරු ලියන කොටුවක් ඔබන්න.'))
      }
      setHeard(live.trim())
    }
    m.onerror = (e) => {
      if (mic.current !== m || e.error === 'no-speech' || e.error === 'aborted') return
      stop(WHY[e.error] || tr('Voice typing නැවතුණා. ආයෙත් mic එක ඔබන්න.'))
    }
    // The browser stops by itself after a silence; go on until the teacher presses stop.
    m.onend = () => {
      if (mic.current !== m) return
      if (++quiet > 4) return stop()
      setTimeout(() => { if (mic.current === m) try { m.start() } catch { stop(tr('Voice typing නැවතුණා. ආයෙත් mic එක ඔබන්න.')) } }, 200)
    }
    mic.current = m
    setProblem(''); setHeard(''); setOn(true)
    try { m.start() } catch { stop(tr('Voice typing නැවතුණා. ආයෙත් mic එක ඔබන්න.')) }
  }
  const change = (next) => { setLanguage(next); if (on) { stop(); start(next) } }
  const keepCaret = (e) => e.preventDefault()

  return (
    <div className="voice">
      <button className={'mic' + (on ? ' on' : '')} aria-pressed={on} onPointerDown={keepCaret} onMouseDown={keepCaret} onClick={() => (on ? stop() : start(language))}><Ico name="mic" size={18} /> {on ? tr('නවත්තන්න') : tr('කතා කරලා ලියන්න')}</button>
      <span className="voice-lang" role="group" aria-label={tr('කතා කරන භාෂාව')}>{[['si', 'සිංහල'], ['en', 'English']].map(([k, n]) => <button key={k} lang={k} aria-pressed={language === k} onPointerDown={keepCaret} onMouseDown={keepCaret} onClick={() => change(k)}>{n}</button>)}</span>
      {on && <span className="heard" lang={heard ? language : siteLang}>{heard || tr('අහගෙන ඉන්නවා… කතා කරන්න')}</span>}
      {problem && <p className="voice-problem" role="alert">{problem}</p>}
    </div>
  )
}
