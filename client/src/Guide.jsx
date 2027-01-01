// How to make a paper, from an empty desk to the printed sheets. The names of buttons come from the app itself,
// and the paper in step 2 is a real one, so this page stays right when those change.
import { useMemo } from 'react'
import { lang, tr } from './i18n.js'
import PaperPages, { Rich } from './paper/PaperPages.jsx'
import { STARTERS, fromStarter } from './paper/starters.js'

const L = (si, en) => (lang === 'en' ? en : si)
const n = (si) => `**${tr(si)}**`
const PASTE = L(`1. බලයේ SI ඒකකය කුමක් ද?
(1) N  (2) J  (3) W  (4) Pa  (5) m
පිළිතුර: 1

II කොටස - රචනා

2. ස්කන්ධය $2 kg$ වන වස්තුවක් $10 N$ බලයකින් අදිනු ලැබේ. [20]
(a) වස්තුවේ ත්වරණය සොයන්න. [10]
පිළිතුර: $a = \\frac{F}{m} = 5 m s^{-2}$
(b) තත්පර 4කට පසු,
(i) ප්‍රවේගය සොයන්න. [5]
(ii) ගමන් කළ දුර සොයන්න. [5]`, `1. What is the SI unit of force?
(1) N  (2) J  (3) W  (4) Pa  (5) m
Answer: 1

Part II - Essay

2. A mass of $2 kg$ is pulled with a force of $10 N$. [20]
(a) Find the acceleration. [10]
Answer: $a = \\frac{F}{m} = 5 m s^{-2}$
(b) After 4 seconds,
(i) find the velocity. [5]
(ii) find the distance. [5]`)
const FORMULAS = [['$x^2$', 'x²'], ['$H_2O$', 'H₂O'], ['$m s^{-2}$', ''], ['$\\frac{F}{m}$', ''], ['$\\sqrt{\\frac{l}{g}}$', ''], [L('**වැදගත්**', '**important**'), '']]

// Where each line of the heading is printed. The places are on a page 794 wide.
const HEAD = [
  ['code', 205, 30, tr('කේතය (උදා: 01 S I)'), 'AL/2027/01-S-II (B)', L('පිටුවේ උඩ මුල්ලේ සම්පූර්ණයෙන්ම. කොටු 3ට යන්නේ අන්තිම කෑලි 3යි: 01, S, II.', 'In full at the top of every page. The three boxes take its last three pieces: 01, S, II.')],
  ['school', 240, 88, tr('පාසල / ආයතනය'), L('ඔබේ පන්තියේ නම', 'Your class name'), L('දෙවන භාෂාවෙන් ඕන නැත්නම් ඒ කොටුව හිස් කරන්න.', 'Empty the second-language box if you do not want it.')],
  ['exam', 205, 163, tr('විභාගය'), L('පළමු වාර පරීක්ෂණය – 2027', 'First Term Test – 2027'), L('ශ්‍රේණියත් මේ ළඟම වැටෙනවා.', 'The grade is printed next to it.')],
  ['subject', 58, 234, tr('විෂය') + ' + ' + tr('පත්‍ර අංකය'), L('භෞතික විද්‍යාව + II', 'Physics + II'), L('විෂයයි I / II අංකයයි වෙන වෙනම කොටු දෙකක ලියන්න.', 'The subject and I / II are typed in two separate boxes.')],
  ['part', 738, 218, tr('කොටසේ නම (උදා: B කොටස - රචනා)'), L('B කොටස – රචනා', 'Part B – Essay'), L('හිස් කළොත් මෙතනට කාලය වැටෙනවා.', 'Leave it empty and the time is printed here instead.')],
  ['first', 40, 326, tr('පළමු ප්‍රශ්නයේ අංකය'), '5', L('B කොටස වෙනම print කරනවා නම් 5 දාන්න. පිටු අංකයත් (9 වගේ) ඒ ළඟම.', 'Put 5 when part B is printed on its own. The page number (such as 9) is next to it.')],
]

// The room a picture takes is known before it arrives, so the page does not jump.
const SIZE = { editor: [1280, 740], picture: [670, 560], question: [526, 820], take: [480, 614] }
const Shot = ({ name, alt, marks }) => (
  <figure className="g-shot"><img src={`/guide/${name}-${lang}.webp`} alt={alt} width={SIZE[name][0]} height={SIZE[name][1]} loading="lazy" />
    {marks && <figcaption><ol>{marks.map((m) => <li key={m}><Rich>{m}</Rich></li>)}</ol></figcaption>}</figure>
)
const Do = ({ items }) => <ol className="g-do">{items.map((x) => <li key={x}><Rich>{x}</Rich></li>)}</ol>
const Tip = ({ children }) => <p className="g-tip"><b>{L('ඉක්මන් ක්‍රමය', 'Quick way')}</b><span><Rich>{children}</Rich></span></p>
const Mind = ({ children }) => <p className="g-tip mind"><b>{L('මතක තියාගන්න', 'Remember')}</b><span><Rich>{children}</Rich></span></p>

// `act` opens the real thing for someone who is signed in. Without it every button leads to Register.
export default function Guide({ act, onAuth }) {
  const run = (what, ...more) => () => (act ? act(what, ...more) : onAuth?.('register'))
  const starter = (key) => fromStarter(STARTERS.find((s) => s.key === key), lang)
  const sample = useMemo(() => starter('phy2b'), []) // eslint-disable-line react-hooks/exhaustive-deps
  const Go = ({ to, children, gold, ...more }) => <button type="button" className={gold ? 'gold' : ''} onClick={to === 'starter' ? run('starter', () => starter(more.starter)) : run(to)}>{children} →</button>

  const WAYS = [
    [L('A/L Physics වගේ විභාග පත්‍රයක්', 'An exam paper such as A/L Physics'), L('Template එකක් ගන්න. Heading එක, රාමුව, ප්‍රශ්න අංක ඔක්කොම හදලා තියෙන්නේ.', 'Take a template. The heading, frame and question numbers are ready.'), <Go key="a" to="starter" starter="phy2" gold>{L('Physics II template එක', 'Physics II template')}</Go>],
    [L('ප්‍රශ්න ටික Word එකක හරි ChatGPT එකක හරි ලියලා තියෙනවා', 'The questions are already typed, in Word or ChatGPT'), L('Copy කරලා paste කරන්න. ප්‍රශ්න, පිළිතුරු, ලකුණු වෙන් වෙලා එනවා.', 'Copy and paste them. Questions, answers and marks are told apart for you.'), <Go key="b" to="paste">{tr('ප්‍රශ්න paste කරන්න')}</Go>],
    [L('පරණ paper එකක file එක තියෙනවා', 'You have the file of an old paper'), L('Word හෝ PDF file එක දෙන්න. Scan කරපු (photo වගේ) PDF එකකින් අකුරු ගන්න බැහැ.', 'Give the Word or PDF file. Words cannot be taken from a scanned PDF, which is only a photo.'), <Go key="c" to="file">{tr('Word / PDF upload')}</Go>],
    [L('ප්‍රශ්න තාම නැහැ', 'You have no questions yet'), L('පාඩම සහ ගණන දුන්නම AI එකෙන් අහන්න ඕන දේ අපි ලියලා දෙනවා. උත්තරේ ආයෙත් paste කරන්න. ප්‍රශ්න හරිද කියලා අනිවාර්යයෙන්ම කියවලා බලන්න.', 'Give the lesson and how many. We write the request for a free AI, and you paste its answer back. Always read the questions for mistakes.'), <Go key="d" to="new">{tr('AI එකෙන් ප්‍රශ්න ගන්න')}</Go>],
    [L('ප්‍රශ්න බැංකුවේ ප්‍රශ්න තියෙනවා', 'Your question bank has questions'), L('ශ්‍රේණිය, පාඩම, ගණන දෙන්න. Paper එක ඉබේම හැදෙනවා.', 'Give the grade, lesson and how many. The paper makes itself.'), <Go key="e" to="auto">{tr('ඉබේ හැදෙන paper')}</Go>],
    [L('ඔබේම heading එකක් එක්ක හිස් paper එකක්', 'An empty paper with your own heading'), L('එක පාරක් හදලා template එකක් විදිහට දිගටම පාවිච්චි කරන්න.', 'Make it once and use it again and again as a template.'), <Go key="f" to="template">{tr('මගේම template එකක් හදන්න')}</Go>],
  ]

  const STEPS = [
    ['start', L('පටන් ගන්න විදිහක් තෝරන්න', 'Choose how to start'), <>
      <p>{L('ඔබ ළඟ දැනට තියෙන දේ අනුව තෝරන්න. කොහෙන් පටන් ගත්තත් අන්තිමට එන්නේ එකම editor එකටයි.', 'Go by what you already have. Whichever you choose, you end up in the same editor.')}</p>
      <div className="g-ways">{WAYS.map(([a, b, go]) => <div key={a}><b>{a}</b><p>{b}</p>{go}</div>)}</div>
      <h3>{L('Editor එක අඳුනගමු', 'Around the editor')}</h3>
      <Shot name="editor" alt={L('Paper editor එක', 'The paper editor')} marks={[
        L('පියවර 4. උඩ ඉඳන් පහළට කරගෙන යන්න: ', 'The four steps. Work from top to bottom: ') + [tr('ප්‍රශ්න'), tr('මුල් කොටස'), tr('පිළිතුරු'), tr('බලලා ගන්න')].map((x) => `**${x}**`).join(' → '),
        L('ලියන තැන. මෙතන ලියන දේ දකුණු පැත්තේ paper එකේ එවෙලෙම පේනවා.', 'Where you type. It shows on the paper at the right straight away.'),
        L('Paper එක print වෙන විදිහටම. එකක් ඔබපුවම ඒක වෙනස් කරන තැන open වෙනවා.', 'The paper exactly as it prints. Press anything on it to change it.'),
        L('PDF සහ Word. වැරදුණොත් ↶ ඔබන්න (Ctrl + Z).', 'PDF and Word. Made a mistake? Press ↶ (Ctrl + Z).')]} /></>],

    ['heading', L('මුල් කොටස (heading එක) පුරවන්න', 'Fill in the heading'), <>
      <p><Rich>{L(`${n('මුල් කොටස')} ඔබන්න. එක කොටුවකට එක දෙයයි. පහළ තියෙන්නේ ඇත්තම paper එකක උඩ කොටසයි, ඒ ඒ දේ ලියන කොටුවයි.`, `Press ${n('මුල් කොටස')}. Each box holds one thing. Below is the top of a real paper, and the box each part comes from.`)}</Rich></p>
      <div className="g-head" aria-hidden="true"><div><PaperPages data={sample} first />{HEAD.map(([k, x, y], i) => <i key={k} style={{ left: x, top: y }}>{i + 1}</i>)}</div></div>
      <div className="g-scroll"><table className="g-table"><thead><tr><th>#</th><th>{L('කොටුව', 'Box')}</th><th>{L('ලියන්නේ', 'Type')}</th><th>{L('දැනගන්න', 'Good to know')}</th></tr></thead><tbody>{HEAD.map(([k, , , box, type, note], i) => <tr key={k}><td><b>{i + 1}</b></td><td>{box}</td><td>{type}</td><td>{note}</td></tr>)}</tbody></table></div>
      <Do items={[
        L(`විභාග පත්‍රයකට ${n('මුල් පිටුවක් (උපදෙස් සහ පරීක්ෂකගේ ලකුණු වගුව)')} tick එක දාන්න. ලකුණු වගුව ප්‍රශ්න වලින් ඉබේම හැදෙනවා.`, `For a full exam paper tick ${n('මුල් පිටුවක් (උපදෙස් සහ පරීක්ෂකගේ ලකුණු වගුව)')}. Its marks table is made from your questions.`),
        L(`${n('+ උපදෙසක්')} ඔබලා සිසුන්ට දෙන උපදෙස් එකින් එක ලියන්න.`, `Press ${n('+ උපදෙසක්')} and write the instructions to students one by one.`),
        L('Heading එකේ හැඩය, පාට, රාමුව, logo එක වෙනස් කරන්නේ **Design** එකෙන්. ලියපු දේ මැකෙන්නේ නැහැ.', 'The shape of the heading, its colour, the frame and your logo are changed under **Design**. Nothing you typed is lost.')]} />
      <Tip>{L(`${n('මතක තියාගන්න')} ඔබන්න. පන්තියේ නම, විෂය, design එක ඊළඟ papers වලට ඉබේම වැටෙනවා.`, `Press ${n('මතක තියාගන්න')}. Your class name, subject and design go into the next papers by themselves.`)}</Tip></>],

    ['parts', L('කොටස් හදාගන්න', 'Set up the parts'), <>
      <p>{L('හැම paper එකක්ම කොටස් කිහිපයක්. එක කොටසක එක වර්ගයක ප්‍රශ්න. A/L Physics II පත්‍රයක් හැදිලා තියෙන්නේ මෙහෙමයි:', 'Every paper is a few parts, and each part holds one kind of question. An A/L Physics II paper is built like this:')}</p>
      <div className="g-tree"><div><b>{L('A කොටස', 'Part A')}</b><span>{tr('ව්‍යුහගත රචනා')}</span><small>{L('01 – 04. Paper එකේම ලියනවා, ඒ නිසා තිත් ඉරි ඕන.', '01 – 04. Answered on the paper, so they need dotted lines.')}</small></div><div><b>{L('B කොටස', 'Part B')}</b><span>{tr('රචනා')}</span><small>{L('05 – 10. වෙන කොළයක ලියනවා, ඒ නිසා පේළි 0යි.', '05 – 10. Answered on other sheets, so 0 lines.')}</small></div></div>
      <Do items={[
        L(`${n('ප්‍රශ්න')} → ${n('කොටසක් දාන්න')} ඔබලා වර්ගය තෝරන්න: ${tr('බහුවරණ')}, ${tr('ව්‍යුහගත රචනා')}, ${tr('රචනා')}…`, `Under ${n('ප්‍රශ්න')} press ${n('කොටසක් දාන්න')} and choose the kind: ${tr('බහුවරණ')}, ${tr('ව්‍යුහගත රචනා')}, ${tr('රචනා')}…`),
        L('කොටසේ උඩම පේළියේ උපදෙස ලියන්න. උදා: ප්‍රශ්න හතරකට පමණක් පිළිතුරු සපයන්න.', 'Write its instruction in the first line of the part, such as: Answer four questions only.'),
        L(`B කොටස අලුත් පිටුවකින් ඕන නම් ${n('අලුත් පිටුවකින් පටන් ගන්න')} tick එක දාන්න.`, `To begin part B on a new page, tick ${n('අලුත් පිටුවකින් පටන් ගන්න')}.`),
        L('කොටසක් උඩට යටට ගේන්න ↑ ↓ ඔබන්න. ප්‍රශ්න අංක ඉබේම හැදෙනවා, අතින් ගහන්න එපා.', 'Move a part with ↑ ↓. The question numbers make themselves, so never type them.')]} /></>],

    ['questions', L('ප්‍රශ්න ලියන්න', 'Write the questions'), <>
      <h3>{L('ක්‍රමය 1: එක පාර paste කරන්න (ඉක්මන්ම)', 'Way 1: paste them all at once (fastest)')}</h3>
      <p>{L('Text එක මේ විදිහට තිබුණොත් අංක, පිළිතුරු, (a) (i) කොටස්, ලකුණු ඔක්කොම හරියටම වෙන් වෙනවා:', 'Text written like this is taken apart correctly: numbers, answers, (a) (i) parts and marks:')}</p>
      <pre className="g-code">{PASTE}</pre>
      <ul className="g-list"><li><Rich>{L('**[20]** කියන්නේ ලකුණු.', '**[20]** is the marks.')}</Rich></li><li><Rich>{L('**පිළිතුර:** පේළිය print වෙන්නේ නැහැ. ඒක යන්නේ marking scheme එකට.', 'The **Answer:** line is not printed. It goes to the marking scheme.')}</Rich></li><li>{L('Paste කළාම ලැයිස්තුවක් එනවා. කහ පාට තැන් විතරක් බලලා හදන්න.', 'After pasting you get a list. Look only at the places marked yellow.')}</li></ul>
      <p><Go to="paste">{L('මේ විදිහට try කරලා බලන්න', 'Try it')}</Go></p>
      <h3>{L('ක්‍රමය 2: එකින් එක ලියන්න', 'Way 2: one at a time')}</h3>
      <Shot name="question" alt={L('ප්‍රශ්නයක් ලියන තැන', 'Writing one question')} marks={[
        L('ප්‍රශ්නය මෙතන ලියන්න.', 'Write the question here.'),
        L(`(a) (b) කොටස්. ${n('+ (i) කොටසක්')} ඔබපුවම ඒක ඇතුළේ (i) (ii) එනවා.`, `Parts (a) (b). Press ${n('+ (i) කොටසක්')} for (i) (ii) inside one.`),
        L('පිළිතුරු ඉඩ: තිත් ඉරි, ප්‍රස්තාර අක්ෂ, ප්‍රස්තාර කොටු හෝ හිස් කොටුවක්. ළඟ තියෙන්නේ පේළි ගණන.', 'Room for the answer: dotted lines, graph axes, graph paper or an empty box, and how many lines.'),
        L('මේ කොටසට ලකුණු.', 'Marks for this part.')]} />
      <h3>{L('සිංහලෙන් type කරන්න', 'Typing in Sinhala')}</h3>
      <Do items={[
        L('Singlish වලින් ගහලා space ඔබන්න: **balaya** → බලය. යෝජනා පේළියෙන් වචනය තෝරන්නත් පුළුවන්.', 'Type Singlish and press space: **balaya** → බලය. You can also pick the word from the suggestions.'),
        L('සිංහල / English මාරු කරන්න **Ctrl + M**.', 'Switch between Sinhala and English with **Ctrl + M**.'),
        L('Mic එක ඔබලා කතා කරන්නත් පුළුවන් (Chrome හෝ Edge).', 'Or press the mic and speak (Chrome or Edge).')]} />
      <h3>{L('සූත්‍ර සහ ඒකක', 'Formulas and units')}</h3>
      <p>{L('සූත්‍රය $ ලකුණු දෙකක් මැද ලියන්න. මතක නැත්නම් ', 'Write a formula between two $ signs, or press ')}<b>{tr('ගණිත සංකේත')}</b>{L(' ඔබලා button එකකින් දාන්න.', ' and use the buttons.')}</p>
      <div className="g-scroll"><table className="g-table formulas"><thead><tr><th>{L('ලියන්නේ', 'You type')}</th>{FORMULAS.map(([a]) => <td key={a}><code>{a}</code></td>)}</tr><tr><th>{L('Print වෙන්නේ', 'It prints')}</th>{FORMULAS.map(([a]) => <td key={a}><Rich>{a}</Rich></td>)}</tr></thead></table></div>
      <h3>{L('9(A) හෝ 9(B) වගේ තේරීම්', 'A choice such as 9(A) or 9(B)')}</h3>
      <p><Rich>{L(`දෙවන ප්‍රශ්නය ඇතුළේ ${n('කලින් ප්‍රශ්නය හෝ මේක හෝ (9(A) / 9(B) වගේ තේරීමක්)')} tick එක දාන්න. අංකයි, "එකකට පමණක් පිළිතුරු සපයන්න" පේළියයි ඉබේම එනවා.`, `Inside the second question tick ${n('කලින් ප්‍රශ්නය හෝ මේක හෝ (9(A) / 9(B) වගේ තේරීමක්)')}. The numbers and the "Answer only one" line come by themselves.`)}</Rich></p></>],

    ['pictures', L('රූප සහ ප්‍රස්තාර දාන්න', 'Add figures and graphs'), <>
      <Do items={[
        L(`ප්‍රශ්නය open කරලා ${n('පින්තූරයක් දාන්න')} ඔබන්න. Photo එකක්, screenshot එකක් හෝ scan එකක් දෙන්න පුළුවන්.`, `Open the question and press ${n('පින්තූරයක් දාන්න')}. A photo, screenshot or scan will do.`),
        L('පොතක පිටුවක photo එකක් නම් ඕන කොටස විතරක් කපාගන්න. කොළේ සුදු කරලා ඉරි පැහැදිලි කරන්නත් පුළුවන්.', 'From a photo of a page, cut out only the part you need. The paper can be made white and the lines clear.'),
        L('Paper එකේ පින්තූරය ඔබන්න. කොනෙන් අල්ලලා ලොකු පොඩි කරන්න, ඇදලා ඕන තැනට ගෙනියන්න.', 'Press the picture on the paper. Pull a corner to resize it, or drag it to where you want it.')]} />
      <Shot name="picture" alt={L('රූපයක් ලොකු පොඩි කිරීම', 'Resizing a figure')} marks={[L('කොන අල්ලලා ලොකු පොඩි කරන්න.', 'Pull a corner to resize.'), L(`වමට, මැදට, දකුණට. වැරදුණොත් ${n('මුල් තැන')}.`, `Left, middle or right. ${n('මුල් තැන')} puts it back.`)]} />
      <ul className="g-list">
        <li><Rich>{L(`සිසුවා ප්‍රස්තාරයක් අඳින තැනකට පින්තූරයක් ඕන නැහැ. පිළිතුරු ඉඩ එකෙන් ${n('ප්‍රස්තාර අක්ෂ')} හෝ ${n('ප්‍රස්තාර කොටු')} තෝරන්න.`, `Where the student draws a graph you need no picture. Choose ${n('ප්‍රස්තාර අක්ෂ')} or ${n('ප්‍රස්තාර කොටු')} as the room for the answer.`)}</Rich></li>
        <li><Rich>{L(`වගුවක් ඕන නම් ${n('කොටසක් දාන්න')} → ${n('වගුවක්')}.`, `For a table press ${n('කොටසක් දාන්න')} → ${n('වගුවක්')}.`)}</Rich></li></ul></>],

    ['arrange', L('පිටුව පිළිවෙලක් කරන්න', 'Tidy the pages'), <>
      <div className="g-scroll"><table className="g-table"><thead><tr><th>{L('ඕන දේ', 'You want')}</th><th>{L('කරන්නේ', 'Do this')}</th></tr></thead><tbody>{[
        [L('ප්‍රශ්නයක් මැදින් කැඩෙන්නේ නැතුව ඊළඟ පිටුවෙන්', 'A question to begin on the next page'), L(`ප්‍රශ්නය ඇතුළේ ${n('මේ ප්‍රශ්නය අලුත් පිටුවකින් පටන් ගන්න')}`, `Inside the question, ${n('මේ ප්‍රශ්නය අලුත් පිටුවකින් පටන් ගන්න')}`)],
        [L('ප්‍රශ්නයක් හෝ කොටසක් එහා මෙහා කරන්න', 'To move a question or part on the page'), L('Paper එකේ ඒක ඔබලා ← ↑ ↓ → හෝ ඇදලා ගෙනියන්න', 'Press it on the paper, then use ← ↑ ↓ → or drag it')],
        [L('පිටු ගණන අඩු කරන්න', 'Fewer pages'), L(`**Design** → ${n('අකුරු ලොකුකම')} 12ට. MCQ නම් ${n('තීරු')} ${tr('දෙකයි')}`, `**Design** → ${n('අකුරු ලොකුකම')} 12. For MCQ, ${n('තීරු')}: ${tr('දෙකයි')}`)],
        [L('“මේ තීරුවේ කිසිවක් නොලියන්න” තීරුව', 'The “Do not write in this column” strip'), L(`**Design** → ${n('"Do not write" තීරුව සහ ලකුණු රවුම් (ව්‍යුහගත)')}`, `**Design** → ${n('"Do not write" තීරුව සහ ලකුණු රවුම් (ව්‍යුහගත)')}`)],
        [L('Paper එක හරහා පන්තියේ නම ලාවට', 'Your class name faintly across the paper'), L(`**Design** → ${n('Watermark (පන්තියේ නම වගේ)')}`, `**Design** → ${n('Watermark (පන්තියේ නම වගේ)')}`)],
      ].map(([a, b]) => <tr key={a}><td>{a}</td><td><Rich>{b}</Rich></td></tr>)}</tbody></table></div></>],

    ['answers', L('පිළිතුරු සහ ලකුණු දාන්න', 'Put in answers and marks'), <>
      <Do items={[
        L(`${n('පිළිතුරු')} ඔබන්න. MCQ නම් නිවැරදි අංකය ඔබන්න, නැත්නම් අංක එක දිගට type කරන්න: 3 1 4 2 5.`, `Press ${n('පිළිතුරු')}. For MCQ press the right number, or type them in a row: 3 1 4 2 5.`),
        L(`රචනා නම් එක් එක් කොටසට පිළිතුර ලියලා ${n('+ ලකුණු බෙදීම')} එකෙන් කරුණෙන් කරුණට ලකුණු දෙන්න.`, `For essays write the answer to each part, and share the marks point by point with ${n('+ ලකුණු බෙදීම')}.`),
        L('Marking scheme එක ඒ වෙලාවෙම දකුණු පැත්තේ හැදෙනවා. ඒක වෙනම file එකක්, සිසුන්ගේ paper එකේ පේන්නේ නැහැ.', 'The marking scheme builds up on the right. It is a separate file and never shows on the students’ paper.')]} />
      <Mind>{L('(a), (b) කොටස්වල ලකුණු එකතුව ප්‍රශ්නයේ මුළු ලකුණු වලට සමාන වෙන්න ඕන. නැත්නම් අන්තිම check එකෙන් කියනවා.', 'The marks of (a), (b) must add up to the marks of the question. The last check tells you when they do not.')}</Mind></>],

    ['check', L('අන්තිම check එක', 'The last check'), <>
      <p><Rich>{L(`${n('බලලා ගන්න')} ඔබන්න. හිස් ප්‍රශ්න, හිස් පිළිතුරු, දෙපාරක් තියෙන ප්‍රශ්න, ලකුණු නොගැළපෙන තැන් පෙන්නනවා. එකක් ඔබපුවම එතනට යනවා.`, `Press ${n('බලලා ගන්න')}. It lists empty questions and answers, repeated questions and marks that do not add up. Press one to go to it.`)}</Rich></p>
      <p>{L('ඊට පස්සේ මේ ටික ඔබම බලන්න:', 'Then look at these yourself:')}</p>
      <ul className="g-ticks">{[
        L('ප්‍රශ්න ඔක්කොම එක පාරක් කියෙව්වා', 'You have read every question once'), L('විභාගයේ නම, අවුරුද්ද, ශ්‍රේණිය, කාලය හරි', 'The exam name, year, grade and time are right'), L('රූප හරි ප්‍රශ්නයට දාලා, අකුරු පැහැදිලියි', 'Each figure is with its own question and is clear'), L('ලියන්න දීලා තියෙන පේළි ගණන ඇති', 'There are enough lines to write on'), L('දෙන දත්ත (g වගේ නියත) ලියලා තියෙනවා', 'The constants needed, such as g, are given')].map((x) => <li key={x}>{x}</li>)}</ul></>],

    ['print', L('PDF / Word ගන්න, print කරන්න', 'Take the PDF or Word file and print'), <>
      <Shot name="take" alt={L('Download කොටුව', 'The download box')} marks={[L('PDF හෝ Word (Word එක Pro).', 'PDF or Word (Word is Pro).'), L('කොළයේ ප්‍රමාණය: A4, A5, A3, B4…', 'The size of the paper: A4, A5, A3, B4…'), L('කොළේ පැත්තක පිටු 1ක්, 2ක් හෝ පොතක් වගේ. පිටු 2 දැම්මම කොළ ඉතුරු වෙනවා.', 'One page on a side, two, or a booklet. Two on a side saves paper.')]} />
      <Do items={[
        L('**PDF** ඔබලා විස්තර තෝරලා ගන්න. Print window එක open වෙනවා.', 'Press **PDF**, choose, and go on. The print window opens.'),
        L('File එකක් ඕන නම් printer එක වෙනුවට **Save as PDF** තෝරන්න. කෙළින්ම print කරනවා නම් ඔබේ printer එක.', 'For a file choose **Save as PDF** as the printer. To print now, choose your own printer.'),
        L('Print window එකේ **Paper size** එක ඔබ තෝරපු එකමද, **Scale** එක 100% ද කියලා බලන්න.', 'In the print window see that **Paper size** is the one you chose and **Scale** is 100%.'),
        L('ගොඩක් print කරන්න කලින් එක කොළයක් print කරලා බලන්න.', 'Print one sheet and look at it before printing them all.')]} /></>],

    ['again', L('ඊළඟ paper එක විනාඩි කිහිපයකින්', 'The next paper in minutes'), <>
      <div className="g-ways">
        <div><b>{tr('Template එකක් කරන්න')}</b><p><Rich>{L(`${n('සැකැස්ම')} එකෙන්. ඊළඟ පාර heading එකයි කොටසුයි හැදිලා, ප්‍රශ්න විතරයි ලියන්න තියෙන්නේ.`, `Under ${n('සැකැස්ම')}. Next time the heading and parts are ready and only the questions are missing.`)}</Rich></p><Go to="mytemplates">{tr('මගේ templates')}</Go></div>
        <div><b>{tr('මේ paper එකේ ප්‍රශ්න ඔක්කොම බැංකුවට')}</b><p><Rich>{L(`${n('බැංකුව')} එකෙන් ප්‍රශ්න ඔක්කොම save කරගන්න. පස්සේ පාඩම අනුව හොයලා ගන්න පුළුවන්.`, `Save all the questions under ${n('බැංකුව')}. Find them again later by lesson.`)}</Rich></p><Go to="bank">{tr('ප්‍රශ්න බැංකුව')}</Go></div>
        <div><b>{tr('A / B paper දෙකක්')}</b><p><Rich>{L(`${n('බලලා ගන්න')} එකෙන්. ප්‍රශ්න පිළිවෙල මාරු කරපු දෙවන MCQ paper එකක්, ඒකේම marking scheme එකත් එක්ක.`, `Under ${n('බලලා ගන්න')}. A second MCQ paper in another order, with its own marking scheme.`)}</Rich></p></div>
      </div>
      <p>{L('හදන හැම paper එකක්ම ඉබේම save වෙනවා. “මගේ වැඩ” එකෙන් ඕන වෙලාවක ආයෙත් ගන්න පුළුවන්.', 'Every paper is saved by itself. Open it again at any time from “My work”.')}</p></>],

    ['stuck', L('හිර වුණොත්', 'If you get stuck'), <div key="s">{[
      [L('අකුරු English වලින් එනවා', 'The letters come out in English'), L('Ctrl + M ඔබන්න, නැත්නම් උඩ තියෙන “English typing” එක ඔබන්න.', 'Press Ctrl + M, or the “English typing” button at the top.')],
      [L('Paste කළාම ප්‍රශ්න එකට ඇලිලා', 'Pasted questions run into each other'), L('හැම ප්‍රශ්නයක්ම අලුත් පේළියකින්, අංකයක් සහ තිතක් එක්ක පටන් ගන්න ඕන: “1. ”. පිළිතුරු (1) (2) විදිහට.', 'Each question must begin on a new line with a number and a full stop: “1. ”. Answers go as (1) (2).')],
      [L('පිටුවේ යට ලොකු හිස් ඉඩක්', 'A large gap at the bottom of a page'), L('ඊළඟ කොටස එතනට මදි නිසා ඊළඟ පිටුවට ගිහින්. රූපය ටිකක් පොඩි කරන්න, නැත්නම් පේළි ගණන අඩු කරන්න.', 'The next piece did not fit and moved on. Make the figure a little smaller or use fewer lines.')],
      [L('Print එකේ පාට හෝ කළු කොටු නැහැ', 'Colours or black boxes are missing in print'), L('Print window එකේ “More settings” → “Background graphics” tick එක දාන්න.', 'In the print window tick “Background graphics” under “More settings”.')],
      [L('වැරදිලා දෙයක් මැකුණා', 'Something was deleted by mistake'), L('Ctrl + Z ඔබන්න. ආයෙත් ඔබද්දී තව පියවරක් ආපස්සට යනවා.', 'Press Ctrl + Z. Press it again to go back further.')],
    ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}<p>{L('තවම බැරි නම් ', 'Still stuck? ')}<a href="#/contact">{L('WhatsApp එකෙන් අහන්න', 'Ask us on WhatsApp')}</a>.</p></div>],
  ]

  return (
    <div className="howto">
      <p className="g-lead">{L('පළවෙනි paper එක හදන කෙනෙකුටත් තනියම කරගන්න පුළුවන් විදිහට, මුල ඉඳන් print කරනකම්. පිළිවෙලට කරගෙන යන්න.', 'From an empty desk to the printed sheets, for someone making their first paper. Follow it in order.')}</p>
      <nav className="g-nav" aria-label={L('පියවර', 'Steps')}>{STEPS.map(([id, name], i) => <button type="button" key={id} onClick={() => document.getElementById('g-' + id).scrollIntoView({ behavior: 'smooth' })}><b>{i + 1}</b>{name}</button>)}</nav>
      {STEPS.map(([id, name, body], i) => <section key={id} id={'g-' + id}><h2><span>{i + 1}</span>{name}</h2>{body}</section>)}
      <div className="g-end"><b>{L('දැන් ඔබේ වාරය', 'Your turn')}</b><Go to="starter" starter="phy2" gold>{L('Physics II paper එකක් පටන් ගන්න', 'Start a Physics II paper')}</Go><Go to="papers">{L('ඔක්කොම templates බලන්න', 'See all templates')}</Go></div>
    </div>
  )
}
