// The teacher's own layout: boxes, tables, lines and pictures placed anywhere, and the paper kept as a template.
import { tr } from '../i18n.js'
import { headKeys } from '../../../shared/paper.js'
import { Ico } from '../studio/shapes.jsx'

const MIDDLE = { x: 247, w: 300, h: 40, size: 16 }
// [name, icon, what is put on the page]
const THINGS = [
  [tr('අකුරු'), 'text', () => ({ kind: 'box', text: tr('මෙතන ලියන්න'), ...MIDDLE })],
  [tr('කොටුවක්'), 'shapes', () => ({ kind: 'box', text: '', ...MIDDLE, h: 90, line: 1.5, round: 8 })],
  [tr('පාට තීරුවක්'), 'palette', (c) => ({ kind: 'box', text: '', x: 58, w: 678, h: 34, fill: c })],
  [tr('වගුවක්'), 'grid', () => ({ kind: 'table', x: 58, w: 678, h: 90, rows: 3, cols: 4, size: 13, cells: [] })],
  [tr('ලියන ඉරි'), 'ruler', () => ({ kind: 'lines', x: 58, w: 678, h: 108 })],
]
const FIELDS = ['school', 'exam', 'subject', 'paperNo', 'grade', 'time', 'marks', 'code', 'topic']

export const isLayout = (x) => Boolean(x) && (['box', 'lines', 'table'].includes(x.kind) || Boolean(x.every))

export default function Layout({ paper, template, names, add, setting, ownHead, photo, library, save, saved, start, busy }) {
  const set = paper.settings
  return (
    <>
      <div className="keep-mine tpl-card">
        {template ? <>
          <p><b>{tr('මේක ඔබේ template එකක්')}</b><span>{tr('මෙතන කරන වෙනස්කම් ඉබේම save වෙනවා. මේකෙන් ඕන තරම් papers හදන්න පුළුවන්.')}</span></p>
          <button className="primary" disabled={busy} onClick={start}>{tr('මේකෙන් paper එකක් හදන්න')}</button>
        </> : <>
          <p><b>{tr('මේ paper එකේ හැඩය දිගටම ඕනද?')}</b><span>{tr('Template එකක් විදිහට තියාගන්න. ඊළඟ paper එක හදද්දී ප්‍රශ්න විතරක් දාන්න.')}</span></p>
          {saved ? <p role="status"><b>✓ {tr('“මගේ templates” වලට දැම්මා')}</b></p> : <span className="row wrap">
            <button className="primary" disabled={busy} onClick={() => save(false)}>{tr('Template එකක් කරන්න')}</button>
            <button disabled={busy} onClick={() => save(true)}>{tr('ප්‍රශ්නත් එක්කම')}</button></span>}
        </>}
      </div>

      <h3>{tr('පිටුවට දාන්න')}</h3>
      <p className="note">{tr('එකක් ඔබන්න. පිටුවේ ඇදලා තැන හදන්න, කොන සහ පැති අල්ලලා ලොකු පොඩි කරන්න.')}</p>
      <div className="tiles">
        {THINGS.map(([name, icon, make]) => <button key={name} onClick={() => add(make(set.accent))}><Ico name={icon} />{name}</button>)}
        {photo}
        <button onClick={library}><Ico name="layers" />{tr('මගේ uploads')}</button>
      </div>

      <h3>{tr('Paper එකෙන් එකට වෙනස් වෙන දේවල්')}</h3>
      <p className="note">{tr('මේවා දැම්මම “මුල් කොටස” එකේ ලියන දේ මෙතනට ඉබේම වැටෙනවා.')}</p>
      <div className="choice">{FIELDS.map((k) => <button key={k} onClick={() => add({ kind: 'box', text: `{${k}}`, ...MIDDLE })}>+ {names[k]}</button>)}
        <button onClick={() => add({ kind: 'box', text: '{page} / {pages}', x: 347, y: 1088, w: 100, h: 24, size: 12, every: true })}>+ {tr('පිටු අංකය')}</button></div>

      <h3>{tr('මුල් කොටස')}</h3>
      {set.style !== 'none' && <><p className="note">{tr('දැන් තියෙන header එක වෙනුවට, එකින් එක ඇදලා හදන්න පුළුවන් එකක් දාන්න.')}</p><button onClick={ownHead}>{tr('මුල් කොටස මම හදන්නම්')}</button></>}
      <label>{tr('ප්‍රශ්න පටන් ගන්න කලින් ඉඩ')}<input type="range" min="0" max="900" step="2" value={set.room} onChange={(e) => setting({ room: Number(e.target.value) })} /></label>
      <label>{tr('පිටුවේ දෙපැත්තේ ඉඩ')}<input type="range" min="30" max="120" value={set.pad} onChange={(e) => setting({ pad: Number(e.target.value) })} /></label>

      <h3>{tr('ප්‍රශ්න කොටස්')}</h3>
      <p className="note">{tr('පිටුවේ කොටසක මාතෘකාව ඔබන්න. පැති අල්ලලා පටු කරන්න, උඩ තිත අල්ලලා පහළට ගන්න. ප්‍රශ්න, පිළිතුරු සහ පින්තූරත් ඒ විදිහටම.')}</p>
    </>
  )
}

// Everything that can be changed about the thing chosen on the page.
export function ItemEditor({ item, paper, names, count, text, change, header, copy, drop, order }) {
  const framed = item.kind === 'text' || item.kind === 'box'
  const keys = framed ? headKeys(item.text) : []
  const set = (next, key) => change(item.id, next, key && item.id + key)
  const range = (label, k, min, max, step = 1) => <label>{label}<input type="range" min={min} max={max} step={step} value={item[k] || 0} onChange={(e) => set({ [k]: Number(e.target.value) }, k)} /></label>
  const size = item.size || (item.kind === 'table' ? 13 : Math.round(Math.max(10, item.w / 9)))
  const colour = (label, k) => <label className="mini">{label}<input type="color" value={item[k] || '#ffffff'} onChange={(e) => set({ [k]: e.target.value }, k)} /></label>
  return (
    <div className="decor-edit">
      <b>{tr('තෝරපු එක')}</b>
      {keys.map((k) => names[k] && <label key={k}>{names[k]}{text(paper.header[k], (v) => header(k, v))}</label>)}
      {framed && <label>{keys.length ? tr('පෙන්වන විදිහ') : tr('අකුරු')}{text(item.text, (v) => set({ text: v }, 'text'), { multiline: true, rows: 2, 'aria-label': tr('අකුරු') })}</label>}
      {item.kind === 'table' && <>
        <div className="row wrap">{[['rows', tr('පේළි'), 30], ['cols', tr('තීරු'), 12]].map(([k, n, max]) => <label className="mini" key={k}>{n}<input type="number" min="1" max={max} value={item[k]} onChange={(e) => e.target.value && set({ [k]: Math.min(max, Math.max(1, Math.floor(Number(e.target.value)))) }, k)} /></label>)}</div>
        <details className="table-cells"><summary>{tr('කොටු ඇතුළේ ලියන්න')}</summary><div style={{ gridTemplateColumns: `repeat(${item.cols}, minmax(80px, 1fr))` }}>{Array.from({ length: item.rows * item.cols }, (_, i) => { const r = Math.floor(i / item.cols); const c = i % item.cols; return <div key={i}>{text(item.cells[r]?.[c] || '', (v) => set({ cells: Array.from({ length: item.rows }, (_, y) => Array.from({ length: item.cols }, (_, x) => (y === r && x === c ? v : item.cells[y]?.[x] || ''))) }, 'cell' + i), { 'aria-label': tr('පේළිය {0}, තීරුව {1}', r + 1, c + 1) })}</div> })}</div></details></>}
      {(framed || item.kind === 'table') && <label>{tr('අකුරු ලොකුකම')} {size}<input type="range" min="8" max="72" value={size} onChange={(e) => set({ size: Number(e.target.value) }, 'size')} /></label>}
      {framed && <div className="row wrap">{[['left', tr('වමට')], ['', tr('මැදට')], ['right', tr('දකුණට')]].map(([k, n]) => <button key={k} aria-pressed={item.align === k} onClick={() => set({ align: k })}>{n}</button>)}<button aria-pressed={!item.light} onClick={() => set({ light: !item.light })}><b>B</b></button></div>}
      {framed && <>{range(tr('රාමුවේ ඝනකම'), 'line', 0, 8, 0.5)}{range(tr('කොන් රවුම්'), 'round', 0, 60)}</>}
      <label>{tr('පළල')}<input type="range" min="24" max="794" value={item.w} onChange={(e) => set({ w: Number(e.target.value) }, 'w')} /></label>
      <label>{tr('ලාවට පෙන්වන්න')}<input type="range" min="5" max="100" value={item.opacity} onChange={(e) => set({ opacity: Number(e.target.value) }, 'o')} /></label>
      <label>{tr('කරකවන්න')}<input type="range" min="-180" max="180" value={item.rot} onChange={(e) => set({ rot: Number(e.target.value) }, 'r')} /></label>
      <label className="tick"><input type="checkbox" checked={item.every} onChange={(e) => set({ every: e.target.checked })} /> {tr('හැම පිටුවකම පෙන්වන්න')}</label>
      <div className="row wrap">
        {item.kind !== 'image' && colour(tr('පාට'), 'color')}
        {framed && <>{colour(tr('පිටුපස පාට'), 'fill')}{item.fill && <button onClick={() => set({ fill: '' })}>{tr('පිටුපස පාට නැතුව')}</button>}</>}
        {!item.every && <label className="mini">{tr('පිටුව')}<select value={Math.min(item.page, count - 1)} onChange={(e) => set({ page: Number(e.target.value) })}>{Array.from({ length: count }, (_, i) => <option key={i} value={i}>{i + 1}</option>)}</select></label>}
      </div>
      <div className="row wrap">
        <button onClick={() => order(true)}>{tr('උඩට ගන්න')}</button><button onClick={() => order(false)}>{tr('යටට දාන්න')}</button>
        <button onClick={copy}>{tr('Copy එකක්')}</button><button onClick={drop}>{tr('මකන්න')}</button>
      </div>
    </div>
  )
}
