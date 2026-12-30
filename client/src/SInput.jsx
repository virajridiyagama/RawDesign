import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { inMath } from '../../shared/rich.js'
import { convertLastWord } from '../../shared/singlish.js'
import { suggest } from '../../shared/suggest.js'

export const TypingContext = createContext(true)

// Words this person has picked are offered first next time. Kept in this browser only.
const used = () => { try { return JSON.parse(localStorage.getItem('siWords')) || {} } catch { return {} } }
const remember = (word) => {
  if (!/[\u0D80-\u0DFF]/.test(word)) return
  try { const all = used(); all[word] = (all[word] || 0) + 1; localStorage.setItem('siWords', JSON.stringify(all)) } catch { /* private window */ }
}

// Where the caret is on the screen, found by laying the same text out in a hidden copy of the box.
function caretSpot(el, at) {
  const style = getComputedStyle(el)
  const box = el.getBoundingClientRect()
  const copy = document.createElement('div')
  for (const p of ['font', 'letterSpacing', 'padding', 'border', 'boxSizing', 'textAlign']) copy.style[p] = style[p]
  Object.assign(copy.style, { position: 'fixed', top: '0', left: '0', width: el.offsetWidth + 'px', visibility: 'hidden', whiteSpace: el.tagName === 'TEXTAREA' ? 'pre-wrap' : 'pre', overflowWrap: 'break-word' })
  copy.textContent = el.value.slice(0, at)
  const mark = copy.appendChild(document.createElement('span'))
  mark.textContent = '\u200b'
  document.body.appendChild(copy)
  const zoom = el.offsetWidth ? box.width / el.offsetWidth : 1
  const x = box.left + (mark.offsetLeft - el.scrollLeft) * zoom
  const y = box.top + (mark.offsetTop + mark.offsetHeight - el.scrollTop) * zoom
  copy.remove()
  return { x: Math.max(8, Math.min(x, box.right, window.innerWidth - 190)), y: Math.min(y, box.bottom) + 4 }
}

// Text box that turns Singlish into Sinhala, offering words to pick from while one is being typed.
export default function SInput({ value, onChange, multiline, onKeyDown, ...rest }) {
  const sinhala = useContext(TypingContext)
  const ref = useRef(null)
  const caret = useRef(null)
  const [menu, setMenu] = useState(null) // { start, end, words, at, x, y }
  const closed = useRef(-1) // the word Escape was pressed on stays as typed

  useLayoutEffect(() => {
    if (caret.current !== null) {
      ref.current.setSelectionRange(caret.current, caret.current)
      caret.current = null
    }
  })
  useEffect(() => { if (!sinhala) setMenu(null) }, [sinhala])
  // The list is placed on the screen, so it goes away when what is under it moves.
  useEffect(() => {
    if (!menu) return undefined
    const away = (e) => { if (!e.target.closest?.('.si-menu')) setMenu(null) }
    window.addEventListener('scroll', away, true)
    return () => window.removeEventListener('scroll', away, true)
  }, [menu])

  const offer = (el) => {
    const end = el.selectionStart
    const word = el.value.slice(0, end).match(/[A-Za-z]+$/)?.[0]
    const start = word ? end - word.length : -1
    if (start !== closed.current) closed.current = -1
    if (!sinhala || !word || closed.current === start || /[A-Za-z]/.test(el.value[end] || '') || inMath(el.value, end)) return setMenu(null)
    setMenu({ start, end, words: suggest(word, used()), at: 0, ...caretSpot(el, start) })
  }

  // Puts a chosen word in place of the Latin letters, with `after` (a space or a full stop) behind it.
  const take = (text, from, to, word, after) => {
    remember(word)
    caret.current = from + word.length + after.length
    onChange(text.slice(0, from) + word + after + text.slice(to + after.length))
    setMenu(null)
  }

  const change = (e) => {
    const el = e.target
    const text = el.value
    const at = el.selectionStart
    const before = text[at - 1] || ''
    const typedSeparator = text.length === (value || '').length + 1 && /[\s.,?!:;)]/.test(before)
    if (typedSeparator && sinhala && menu && menu.end === at - 1 && /^[A-Za-z]+$/.test(text.slice(menu.start, menu.end))) return take(text, menu.start, menu.end, menu.words[menu.at], before)
    const r = sinhala && typedSeparator && closed.current < 0 && !inMath(text, at - 1) && convertLastWord(text, at - 1)
    if (!r) { onChange(text); if (typedSeparator) { closed.current = -1; return setMenu(null) } return offer(el) }
    caret.current = r.caret + 1
    onChange(r.text)
    setMenu(null)
  }

  const key = (e) => {
    if (menu) {
      const stop = () => { e.preventDefault(); e.stopPropagation() }
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
      if (step) { stop(); return setMenu({ ...menu, at: (menu.at + step + menu.words.length) % menu.words.length }) }
      if ((e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) || (e.key === 'Tab' && !e.shiftKey)) { stop(); return take(value, menu.start, menu.end, menu.words[menu.at], '') }
      if (e.key === 'Escape') { stop(); closed.current = menu.start; return setMenu(null) }
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) setMenu(null)
    }
    onKeyDown?.(e)
  }

  const blur = () => {
    const now = value || ''
    if (sinhala && closed.current < 0 && /[A-Za-z]$/.test(now) && !inMath(now, now.length)) {
      if (menu?.end === now.length) take(now, menu.start, menu.end, menu.words[menu.at], '')
      else { const r = convertLastWord(now, now.length); if (r) onChange(r.text) }
    }
    setMenu(null)
  }

  const Tag = multiline ? 'textarea' : 'input'
  return (
    <>
      <Tag ref={ref} value={value || ''} onChange={change} onKeyDown={key} onBlur={blur} {...rest} />
      {menu && createPortal(
        <ul className="si-menu" role="listbox" style={{ left: menu.x, top: menu.y }} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation() }} onMouseDown={(e) => e.preventDefault()}>
          {menu.words.map((w, i) => <li key={w} role="option" aria-selected={i === menu.at} onClick={() => { take(value, menu.start, menu.end, w, value[menu.end] ? '' : ' '); ref.current.focus() }}>{w}</li>)}
        </ul>, document.body)}
    </>
  )
}
