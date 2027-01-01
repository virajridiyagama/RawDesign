// Chooses a Word or PDF file by pressing or by dropping it.
import { useRef, useState } from 'react'
import { tr } from '../i18n.js'
import { Ico } from '../studio/shapes.jsx'
import { ACCEPT } from './open.js'

export default function FilePick({ onFile, busy, accept = ACCEPT, title, note }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const drop = (e) => { e.preventDefault(); e.stopPropagation(); setOver(false); const f = e.dataTransfer.files[0]; if (f && !busy) onFile(f) }
  return (
    <button type="button" className={'file-pick' + (over ? ' over' : '')} disabled={Boolean(busy)} onClick={() => input.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <Ico name="upload" size={24} /><span><b>{busy || title}</b><small>{note || tr('File එක server එකට යන්නේ නැහැ. ඔබේ browser එකේම කියවනවා.')}</small></span>
      <input ref={input} type="file" hidden accept={accept} onClick={(e) => e.stopPropagation()} onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) onFile(f) }} />
    </button>
  )
}
