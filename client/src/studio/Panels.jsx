import { tr } from '../i18n.js'
import { useState } from 'react'
import { api } from '../api.js'
import { LibraryGrid, UploadButton } from '../Library.jsx'
import { PALETTES } from '../templates.js'
import { ColorSets, TemplateThumb, findTemplates } from './DesignThumb.jsx'
import { ICONS, Ico, LINES, SHAPES, shapePath } from './shapes.jsx'
import { PRESETS } from './model.js'
import { PHOTOS, photoUrl } from './photos.js'
import { shrinkFile } from './render.js'

export const ProBadge = () => <span className="pro"><Ico name="crown" size={13} /> Pro</span>
const BASIC = ['#000000', '#1c1d22', '#5b6275', '#aab0c0', '#ffffff', '#ff5c3a', '#ff7a5c', '#ffb56b', '#ffd84d', '#dcb86f', '#bce870', '#5fe0d0', '#0b8f7a', '#053b3a', '#4fa3ff', '#1433c4', '#10183f', '#3a22a8', '#8df0d0', '#8f1d4f', '#4a0f2e', '#7a2412']

export function ColorBtn({ label, value, onChange, extra = [], none }) {
  const all = [...new Set([...extra, ...BASIC])]
  return (
    <details className="pop">
      <summary title={label} aria-label={label}><span className="chip" style={{ background: value === 'none' ? undefined : value }} /></summary>
      <div className="pop-body colors">
        <b>{label}</b>
        <div>{all.map((c) => <button key={c} className="chip" aria-label={c} aria-pressed={c === value} style={{ background: c }} onClick={() => onChange(c)} />)}</div>
        <label>{tr('වෙන පාටක්')}<input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} /></label>
        {none && <button onClick={() => onChange('none')}>{tr('පාටක් නැතුව')}</button>}
      </div>
    </details>
  )
}

export function TemplatesPanel({ design, onApply }) {
  const same = Object.entries(PRESETS).find(([, p]) => p.w === design.w && p.h === design.h)?.[0]
  const [query, setQuery] = useState('')
  const [preset, setPreset] = useState(same || '')
  const [color, setColor] = useState('')
  return (
    <>
      <input type="search" placeholder={tr('Template හොයන්න')} aria-label={tr('Template හොයන්න')} value={query} onChange={(e) => setQuery(e.target.value)} />
      <select aria-label={tr('වර්ගය')} value={preset} onChange={(e) => setPreset(e.target.value)}>
        <option value="">{tr('හැම වර්ගයක්ම')}</option>
        {Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}
      </select>
      <details className="tpl-colors"><summary>{tr('පාට තෝරන්න')}</summary><ColorSets value={color} onChange={setColor} first={<button type="button" className="chip reset" aria-label={tr('මුල් පාට')} title={tr('මුල් පාට')} aria-pressed={!color} onClick={() => setColor('')}>✕</button>} /></details>
      <div className="tpl-grid">{findTemplates(query, preset).map((t) => (color ? { ...t, color } : t)).map((t) => <button key={t.id} title={t.name} onClick={() => onApply(t)}><TemplateThumb item={t} /></button>)}</div>
    </>
  )
}

const TEXT_STARTS = [
  [tr('ලොකු මාතෘකාවක්'), { size: 0.1, family: 'gemunu', bold: true, lh: 1.2 }],
  [tr('උප මාතෘකාවක්'), { size: 0.055, bold: true }],
  [tr('විස්තර අකුරු'), { size: 0.035 }],
]
const TEXT_STYLES = [
  [tr('විභාගය'), { family: 'gemunu', bold: true, effect: 'highlight', color: '#0d1438', color2: '#ff6a4d', lh: 1.25 }],
  [tr('ජයග්‍රහණය'), { family: 'stick', bold: true, effect: 'outline', color: '#ffffff', color2: '#9b1c1c', lh: 1.25 }],
  [tr('සාහිත්‍යය'), { family: 'abhaya', bold: true, effect: 'shadow', color: '#6b1230', color2: '#f59e0b', lh: 1.25 }],
  [tr('විද්‍යා දිනය'), { family: 'yaldevi', bold: true, effect: 'highlight', color: '#ffffff', color2: '#1f6fd1', lh: 1.3 }],
]
export function TextPanel({ onAdd }) {
  return (
    <>
      <p className="note">{tr('Singlish වලින් ගහලා space ඔබන්න, සිංහල වෙනවා.')}</p>
      {TEXT_STARTS.map(([t, o], i) => <button key={t} className={'text-start s' + i} onClick={() => onAdd(t, o)}>{t}</button>)}
      <h3>{tr('හැඩ දාපු අකුරු')}</h3>
      <div className="style-grid">{TEXT_STYLES.map(([t, o]) => <button key={t} className={`styled ${o.family} ${o.effect}`} style={{ '--c': o.color, '--d': o.color2 }} onClick={() => onAdd(t, { size: 0.1, ...o })}><span>{t}</span></button>)}</div>
    </>
  )
}

const drawn = (name) => { // same outline as the canvas, as an SVG clip
  const pts = document.createElement('canvas')
  pts.width = pts.height = 64
  const c = pts.getContext('2d')
  c.translate(4, 4); c.fillStyle = '#28315c'; c.fill(shapePath(name, 56, 56))
  return pts.toDataURL()
}
let shapeImages
const EMOJI = ['📚', '✏️', '🎓', '🏆', '⭐', '🔬', '🧪', '🧮', '🌍', '💡', '🎨', '⚽', '🎵', '📣', '📅', '✅', '❤️', '🔥', '🎉', '👏']
export function ElementsPanel({ onShape, onIcon, onEmoji }) {
  const [query, setQuery] = useState('')
  shapeImages ||= Object.fromEntries(Object.keys(SHAPES).map((k) => [k, drawn(k)]))
  const has = (k) => k.includes(query.trim().toLowerCase())
  return (
    <>
      <input type="search" placeholder={tr('උදා: star, book, arrow')} aria-label={tr('Elements හොයන්න')} value={query} onChange={(e) => setQuery(e.target.value)} />
      <h3>{tr('ඉරි')}</h3>
      <div className="tiles3">{LINES.filter(has).map((k) => <button key={k} aria-label={k} onClick={() => onShape(k)}><i className={'ln ' + k} /></button>)}</div>
      <h3>{tr('හැඩතල')}</h3>
      <div className="tiles">{Object.keys(SHAPES).filter(has).map((k) => <button key={k} title={k} aria-label={k} onClick={() => onShape(k)}><img src={shapeImages[k]} alt="" /></button>)}</div>
      <h3>{tr('අධ්‍යාපනික icons')}</h3>
      <div className="tiles">{Object.keys(ICONS).filter(has).map((k) => <button key={k} title={k} aria-label={k} onClick={() => onIcon(k)}><Ico name={k} size={30} /></button>)}</div>
      {!query && <><h3>Emoji</h3><div className="tiles">{EMOJI.map((k) => <button key={k} className="emoji" onClick={() => onEmoji(k)}>{k}</button>)}</div></>}
    </>
  )
}

export function UploadsPanel({ assets, onAdd, onPlace, onError }) {
  const [query, setQuery] = useState('')
  const ready = Object.entries(PHOTOS).filter(([k, [, words]]) => `${k} ${words}`.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <>
      <UploadButton onError={onError} onDone={onPlace}>{tr('Photo එකක් upload කරන්න')}</UploadButton>
      <p className="note">{tr('Photo එකක් පිටුවට ඇදලා දාන්නත්, copy කරලා Ctrl+V කරන්නත් පුළුවන්.')}</p>
      <h3>{tr('මගේ uploads')}</h3>
      <LibraryGrid onPick={onPlace} onError={onError} />
      {Object.keys(assets).length > 0 && <h3>{tr('මේ design එකේ')}</h3>}
      <div className="uploads">{Object.entries(assets).map(([id, url]) => <button key={id} aria-label={tr('පිටුවට දාන්න')} onClick={() => onAdd(id)}><img src={url} alt="" /></button>)}</div>
      <h3>{tr('සූදානම් photos')}</h3>
      <input type="search" placeholder={tr('උදා: book, flower, sky')} aria-label={tr('Photos හොයන්න')} value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="uploads ready-photos">{ready.map(([k, [, words]]) => <button key={k} title={words} aria-label={words} onClick={() => onPlace({ url: photoUrl(k) })}><img src={photoUrl(k)} alt="" loading="lazy" /></button>)}</div>
      {!ready.length && <p className="note">{tr('ගැළපෙන photo එකක් නැහැ.')}</p>}
    </>
  )
}

export function BackgroundPanel({ bg, brand, onBg, onArt }) {
  const pairs = [['#10183f', '#1433c4'], ['#3a22a8', '#ff7a5c'], ['#053b3a', '#5fe0d0'], ['#4a0f2e', '#ff7a5c'], ['#1c1d22', '#7a6338'], ['#06384f', '#4fa3ff'], ['#8f1d4f', '#ffb56b'], ['#eef2ff', '#ffd0c2'], ['#2d1457', '#1433c4']]
  return (
    <>
      {bg.type === 'art' && <><h3>{tr('Template එකේ පාට')}</h3><div className="chips">{Object.entries(PALETTES).map(([k, [main, accent]]) => <button key={k} className="chip" aria-label={k} aria-pressed={bg.color === k} style={{ background: `linear-gradient(135deg, ${main} 50%, ${accent} 50%)` }} onClick={() => onArt(k)} />)}</div></>}
      <h3>{tr('තනි පාටක්')}</h3>
      <div className="chips">{[...new Set([...brand.colors, ...BASIC, ...Object.values(PALETTES).map((c) => c[2])])].map((c) => <button key={c} className="chip" aria-label={c} style={{ background: c }} onClick={() => onBg({ type: 'color', color: c })} />)}</div>
      <label>{tr('වෙන පාටක්')}<input type="color" value={bg.type === 'color' ? bg.color : '#ffffff'} onChange={(e) => onBg({ type: 'color', color: e.target.value })} /></label>
      <h3>{tr('පාට දෙකක මිශ්‍රණයක්')}</h3>
      <div className="tiles3">{pairs.map(([a, b]) => <button key={a} aria-label={`${a} ${b}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} onClick={() => onBg({ type: 'grad', color: a, color2: b, dir: 'diag' })} />)}</div>
      {bg.type === 'grad' && <div className="row"><label>{tr('පළමු පාට')}<input type="color" value={bg.color} onChange={(e) => onBg({ ...bg, color: e.target.value })} /></label><label>{tr('දෙවෙනි පාට')}<input type="color" value={bg.color2} onChange={(e) => onBg({ ...bg, color2: e.target.value })} /></label></div>}
    </>
  )
}

const nameOf = (e) => (e.type === 'draw' ? tr('ඇඳපු ඉරක්') : e.type === 'text' ? e.text.replace(/\s+/g, ' ').slice(0, 26) || tr('අකුරු') : e.type === 'image' ? 'Photo' : e.icon || e.shape)
export function LayersPanel({ els, sel, onSelect, onMove, onLock }) {
  if (!els.length) return <p className="note">{tr('මේ පිටුවේ තවම කිසිවක් නැහැ.')}</p>
  return (
    <ol className="layers">{[...els].reverse().map((e) => (
      <li key={e.id} className={sel.includes(e.id) ? 'on' : ''}>
        <button className="grow" onClick={() => onSelect(e.id)}><Ico name={e.type === 'text' ? 'text' : e.type === 'image' ? 'image' : e.type === 'draw' ? 'pencil' : e.icon || 'shapes'} size={16} /> {nameOf(e)}</button>
        <button aria-label={tr('උඩට')} onClick={() => onMove(e.id, 1)}>↑</button>
        <button aria-label={tr('යටට')} onClick={() => onMove(e.id, -1)}>↓</button>
        <button aria-label="Lock" aria-pressed={Boolean(e.lock)} onClick={() => onLock(e.id)}>{e.lock ? '🔒' : '🔓'}</button>
      </li>
    ))}</ol>
  )
}

export function BrandPanel({ user, brand, setBrand, onLogo, onError, needPro }) {
  const [color, setColor] = useState('#1433c4')
  if (!user.pro) return <div className="pro-box"><ProBadge /><h3>Brand kit</h3><p>{tr('ඔබේ පන්තියේ පාට සහ logo එක එක පාරක් දාන්න. හැම design එකකදීම ළඟ තියෙනවා.')}</p><button className="gold" onClick={needPro}>{tr('Pro ගැන බලන්න')}</button></div>
  const save = (next) => api('/brand', { method: 'PUT', body: next }).then(setBrand, (e) => onError(e.message))
  return (
    <>
      <h3>{tr('මගේ පාට')}</h3>
      <div className="chips">{brand.colors.map((c) => <button key={c} className="chip" title={tr('අයින් කරන්න')} aria-label={tr('{0} අයින් කරන්න', c)} style={{ background: c }} onClick={() => save({ ...brand, colors: brand.colors.filter((x) => x !== c) })} />)}</div>
      <div className="row"><input type="color" aria-label={tr('අලුත් පාට')} value={color} onChange={(e) => setColor(e.target.value)} /><button disabled={brand.colors.length >= 12 || brand.colors.includes(color)} onClick={() => save({ ...brand, colors: [...brand.colors, color] })}>{tr('පාට එකතු කරන්න')}</button></div>
      <p className="note">{tr('පාටක් ඔබලා අයින් කරන්න පුළුවන්.')}</p>
      <h3>{tr('මගේ logo එක')}</h3>
      {brand.logo && <button className="logo-pick" onClick={() => onLogo(brand.logo)}><img src={brand.logo} alt={tr('Logo එක පිටුවට දාන්න')} /></button>}
      <label className="upload">{brand.logo ? tr('Logo එක මාරු කරන්න') : tr('Logo එක upload කරන්න')}<input type="file" accept="image/*" onChange={(e) => e.target.files[0] && shrinkFile(e.target.files[0], 500).then((r) => save({ ...brand, logo: r.url })).catch((err) => onError(err.message))} /></label>
    </>
  )
}
