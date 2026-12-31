import { tr } from '../i18n.js'

export const SAY = {
  none: () => tr('තාම ප්‍රශ්න නැහැ.'),
  school: () => tr('පන්තියේ හෝ පාසලේ නම ලියලා නැහැ.'),
  subject: () => tr('විෂය ලියලා නැහැ.'),
  empty: (x) => tr('{0} ප්‍රශ්නය හිස්.', x.n),
  option: (x) => tr('{0} ප්‍රශ්නයේ හිස් පිළිතුරක් තියෙනවා.', x.n),
  same: (x) => tr('{0} ප්‍රශ්නයේ එකම පිළිතුර දෙපාරක් තියෙනවා.', x.n),
  count: (x) => tr('{0} ප්‍රශ්නයේ පිළිතුරු {1}යි. අනිත් ඒවායේ {2}යි.', x.n, ...x.of),
  diagram: (x) => tr('{0} ප්‍රශ්නයට රූප සටහනක් දාන්න ඕන.', x.n),
  unread: (x) => tr('{0} ප්‍රශ්නයේ කියවන්න බැරි වුණු තැනක් තියෙනවා: [?]', x.n),
  twice: (x) => tr('{0} ප්‍රශ්නය {1} ප්‍රශ්නයම තමයි.', x.n, x.of),
  marks: (x) => tr('{0} ප්‍රශ්නයට ලකුණු {1}යි, කොටස් වල එකතුව {2}යි.', x.n, ...x.of),
}

// The last look before printing: what is still wrong, then the ways to take the paper.
export default function Check({ problems, open, pdf, word, scheme, next, ab, pro, busy }) {
  const wrong = problems.filter((x) => x.must)
  const small = problems.filter((x) => !x.must && x.k !== 'answer')
  const unanswered = problems.filter((x) => x.k === 'answer')
  const row = (x, i) => <li key={i} className={x.must ? 'must' : ''}><button onClick={() => open(x)}><span>{SAY[x.k](x)}</span><b>{tr('හරිගස්සන්න')} →</b></button></li>
  return (
    <div className="last-check">
      <h3>{tr('අන්තිම check එක')}</h3>
      {!wrong.length && <p className="all-good" role="status">✓ {tr('වැරදි කිසිවක් හමු වුණේ නැහැ. ප්‍රශ්නත් එක පාරක් කියවලා බලන්න.')}</p>}
      {wrong.length > 0 && <p className="note" role="status">{tr('හදන්න ඕන තැන් {0}ක් තියෙනවා. එකක් ඔබපුවම එතනට යනවා.', wrong.length)}</p>}
      <ul>{[...wrong, ...small].map(row)}
        {unanswered.length > 0 && <li><button onClick={() => open(unanswered[0])}><span>{tr('ප්‍රශ්න {0}කට පිළිතුරු දාලා නැහැ. Marking scheme එකක් ඕන නම් විතරක් දාන්න.', unanswered.length)}</span><b>{tr('දාන්න')} →</b></button></li>}</ul>
      <h3>{tr('Paper එක ගන්න')}</h3>
      <div className="take">
        <button className="gold" disabled={busy} onClick={pdf}>PDF / Print</button>
        <button disabled={busy} onClick={word}>Word {!pro && <span className="pro-tag">Pro</span>}</button>
        <button onClick={scheme}>Marking scheme →</button>
      </div>
      <p className="note">{tr('A4, A5, A3 වගේ ප්‍රමාණයක් සහ කොළේ පිටු 2ක් දාන විදිහ ඊළඟට තෝරන්න පුළුවන්.')}</p>
      {ab && <><h3>{tr('A / B paper දෙකක්')}</h3>
        <p className="note">{tr('MCQ ප්‍රශ්නයි පිළිතුරුයි වෙන පිළිවෙලකට දාලා දෙවෙනි paper එකක් හදනවා. ඒකටම ගැළපෙන marking scheme එකත් හැදෙනවා.')}</p>
        <button onClick={ab}>{tr('A / B paper හදන්න')}</button></>}
      <h3>{tr('ඊළඟ සතියට')}</h3>
      <button onClick={next}>{tr('මේ හැඩයෙන්ම ඊළඟ අංකයේ paper එක')}</button>
    </div>
  )
}
