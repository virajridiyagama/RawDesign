import { tr } from './i18n.js'
import { useState } from 'react'
import { fmToUnicode } from './fm.js'

export default function Converter() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)
  const output = fmToUnicode(input)
  return (
    <div className="card">
      <h2>FM font → Unicode</h2>
      <p>{tr('පරණ FM Abhaya වර්ගයේ font වලින් type කළ අකුරු මෙතනට paste කරන්න. ප්‍රතිඵලය paper එකකට දාන්න පෙර කියවා බලන්න.')}</p>
      <textarea rows="8" value={input} onChange={(e) => { setInput(e.target.value); setCopied(false) }} placeholder="wïud" />
      <textarea rows="8" value={output} readOnly aria-label="Unicode" />
      <button disabled={!output} onClick={() => navigator.clipboard.writeText(output).then(() => setCopied(true))}>{copied ? tr('Copy වුණා') : tr('Copy කරන්න')}</button>
    </div>
  )
}
