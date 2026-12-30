import { tr } from './i18n.js'
// A miniature question paper, used as an illustration.
export default function PaperArt() {
  return (
    <span className="paper-art" aria-hidden="true">
      <b>{tr('තෙවන වාර පරීක්ෂණය')}</b>
      <span className="mid">{tr('10 ශ්‍රේණිය – විද්‍යාව')}</span>
      <b className="sec">{tr('I. නිවැරදි පිළිතුර තෝරන්න.')}</b>
      <span>{tr('1. ශාක ආහාර නිපදවන ක්‍රියාවලිය කුමක්ද?')}</span>
      <span className="opts"><i>{tr('(1) ශ්වසනය')}</i><i>{tr('(2) ප්‍රභාසංස්ලේෂණය')}</i></span>
      <span>{tr('2. ජලයේ රසායනික සූත්‍රය කුමක්ද?')}</span>
      <span className="opts"><i>(1) H₂O</i><i>(2) CO₂</i></span>
      <b className="sec">{tr('II. හිස්තැන් පුරවන්න.')}</b>
      <span>{tr('1. පෘථිවිය සූර්යයා වටා යාමට දින ......... ගතවේ.')}</span>
    </span>
  )
}
