// Words of the information pages, in both languages.
// The Privacy page describes what the code really does: change it when that changes.
import { lang } from './i18n.js'

const L = (si, en) => (lang === 'en' ? en : si)
export const UPDATED = '2027-01-01'
export const REFUND_DAYS = 7
export const REFUND_REPLY_DAYS = 3
export const TRIAL_DAYS = 7
export const PLANS = [[L('මාසයකට', 'One month'), 'Rs 990'], [L('වාරයකට (මාස 3)', 'One term (3 months)'), 'Rs 2,490'], [L('අවුරුද්දකට', 'One year'), 'Rs 7,900']]

export const FAQ = [
  [L('RawDesign කියන්නේ මොකක්ද?', 'What is RawDesign?'), L('ගුරුවරුන්ට ප්‍රශ්න පත්‍ර, tute කවර, class post, සහතික වගේ දේවල් සිංහලෙන් හා English වලින් හදන්න පුළුවන් web app එකක්. මොනවත් install කරන්න ඕන නැහැ.', 'A web app where teachers make question papers, tute covers, class posts and certificates in Sinhala and English. There is nothing to install.')],
  [L('මේක නොමිලේද?', 'Is it free?'), L('Account එක නොමිලේ. හැම මාසෙකම නොමිලේ downloads 3ක් ලැබෙනවා. සීමාවක් නැති downloads, Word download, logo, brand kit, resize වගේ දේවල් Pro plan එකේ තියෙනවා.', 'The account is free and includes 3 downloads each month. Unlimited downloads, Word download, logo, the brand kit, resize and more are in the Pro plan.')],
  [L('Trial එකක් තියෙනවද?', 'Is there a free trial?'), L('ඔව්. අලුතින් register වුණාම දවස් 7ක් Pro නොමිලේ. Card එකක් ඉල්ලන්නේ නැහැ. එක phone number එකකට එක පාරයි. ඉවර වුණාම account එක නොමිලේ plan එකට යනවා; හදපු දේවල් මැකෙන්නේ නැහැ.', 'Yes. A new account gets Pro free for 7 days, with no card. One trial for each phone number. Afterwards the account moves to the free plan; your work is kept.')],
  [L('Pro ගන්නේ කොහොමද?', 'How do I get Pro?'), L('WhatsApp එකෙන් අපිට message එකක් දාලා, ඔබ register වුණු email ලිපිනය කියන්න. ගෙවීම් විස්තර අපි එවනවා. ගෙවීම තහවුරු වුණාම account එකට Pro දෙනවා.', 'Send us a WhatsApp message with the email address you registered with. We reply with the payment details, and switch Pro on once the payment is confirmed.')],
  [L('Download එකක් කියන්නේ මොකක්ද?', 'What counts as a download?'), L('Design එකක් PNG, JPG හෝ PDF විදිහට ගැනීම, සහ ප්‍රශ්න පත්‍රයක් Word හෝ PDF විදිහට ගැනීම. හදන එකයි save කරන එකයි ගණන් ගැනෙන්නේ නැහැ.', 'Taking a design as PNG, JPG or PDF, or a paper as Word or PDF. Making and saving your work is not counted.')],
  [L('සිංහලෙන් type කරන්නේ කොහොමද?', 'How do I type in Sinhala?'), L('Singlish වලින් ගහලා space ඔබන්න: amma → අම්ම, paasala → පාසල. Ctrl + M එබුවම සිංහල / English typing මාරු වෙනවා. Papers editor එකේ mic එකෙන් කතා කරලත් ලියන්න පුළුවන්.', 'Type in Singlish and press space: amma → අම්ම, paasala → පාසල. Ctrl + M switches between Sinhala and English typing. In the paper editor you can also speak into the microphone.')],
  [L('ප්‍රශ්න පත්‍රයකට පිටු කීයක් දාන්න පුළුවන්ද?', 'How many pages can a paper have?'), L('ඕන තරම්. ප්‍රශ්න වැඩි වෙද්දී පිටු ඉබේම හැදෙනවා. "+ අලුත් පිටුවක්" එබුවම හිස් පිටුවකුත් ගන්න පුළුවන්.', 'As many as you need. Pages are added as your questions grow, and “+ New page” gives you an empty one.')],
  [L('හදපු paper එක Word වලින් වෙනස් කරන්න පුළුවන්ද?', 'Can I change a paper in Word?'), L('ඔව්. Word file එකක් විදිහට download කරන්න පුළුවන්. හැබැයි පිටුවේ දාන සරසිලි, අකුරු වර්ගය සහ සමහර header design Word එකේ ඒ විදිහටම එන්නේ නැහැ. ඒවා ඕන නම් PDF ගන්න.', 'Yes, you can download a Word file. Decorations, the chosen font and some header designs do not carry over to Word; use PDF to keep them.')],
  [L('Marking scheme එකකුත් හදන්න පුළුවන්ද?', 'Can I make a marking scheme too?'), L('ඔව්. Paper එකේ “පිළිතුරු” tab එකේ පිළිතුරු සහ ලකුණු බෙදීම ලියද්දී marking scheme එක ඉබේම හැදෙනවා. හදන එකයි බලන එකයි නොමිලේ; PDF හෝ Word විදිහට download කරන්න Pro plan එක ඕන.', 'Yes. Write the answers and marks in the “Marking” tab of a paper and the scheme makes itself. Writing and viewing it is free; downloading it as PDF or Word needs the Pro plan.')],
  [L('පරණ Word / PDF paper එකකින් අලුත් එකක් හදන්න පුළුවන්ද?', 'Can I make a new paper from an old Word or PDF file?'), L('ඔව්. “Word / PDF upload” ඔබලා file එක දාන්න. ප්‍රශ්න, පිළිතුරු, පින්තූර වෙන් වෙලා එනවා. දාන්න කලින් කියවලා බලන්න. Scan කරපු (photo) PDF එකක අකුරු කියවන්න බැහැ. File එක ඔබේ browser එකේම කියවනවා, අපේ server එකේ save වෙන්නේ නැහැ.', 'Yes. Press “Word / PDF upload” and choose the file. The questions, answers and pictures come in separated; read them through before you use them. Text in a scanned (photo) PDF cannot be read. The file is read in your own browser and is not saved on our server.')],
  [L('Word එකක් PDF කරන්න, PDF එකක් Word කරන්න පුළුවන්ද?', 'Can I turn Word into PDF, and PDF into Word?'), L('ඔව්, “Word ↔ PDF” එකෙන්. එක file එකක් එක download එකක් විදිහට ගණන් වෙනවා. වෙනස් කරන්න පුළුවන් Word එකේ වගු සහ පිටුවේ හැඩය ටිකක් වෙනස් වෙනවා.', 'Yes, under “Word ↔ PDF”. Each file counts as one download. In an editable Word file, tables and the page layout will differ a little.')],
  [L('ප්‍රශ්න බැංකුව කියන්නේ මොකක්ද?', 'What is the question bank?'), L('ඔබේ ප්‍රශ්න විෂය, ශ්‍රේණිය, පාඩම අනුව තියාගන්න තැනක්. පස්සේ ඒවා තෝරලා අලුත් paper එකක් හදන්න පුළුවන්. ඔබේ ප්‍රශ්න වෙන ගුරුවරුන්ට පේන්නේ නැහැ. නොමිලේ ප්‍රශ්න 50යි, Pro එකේ 2000යි.', 'A place to keep your own questions by subject, grade and lesson, and to choose from when making a new paper. Other teachers cannot see them. 50 questions on the free plan, 2000 on Pro.')],
  [L('AI එකකින් ප්‍රශ්න ගන්න පුළුවන්ද?', 'Can I use an AI for questions?'), L('ඔව්. දැනටමත් ගත්ත text එකක් තියෙනවා නම් “Text එක paste කරන්න” ඔබලා දාන්න. නැත්නම් “AI එකෙන් ප්‍රශ්න ගන්න” ඔබලා ඕන දේ තේරුවම request එකක් හැදෙනවා. ඒක ChatGPT, Gemini වගේ එකකට දාලා, ලැබෙන උත්තරය මෙතන paste කරන්න. Paper එකයි marking scheme එකයි හැදෙනවා. AI එකට වරදින්න පුළුවන් නිසා ඔක්කොම බලන්න.', 'Yes. If you already have the text, press “Paste the text”. If not, press “Get questions from an AI”, choose what you need and a request is written for you. Give it to ChatGPT or Gemini and paste the answer back here to get the paper and its marking scheme. An AI can be wrong, so check everything.')],
  [L('මගේ photo එක සහ logo එක දාන්න පුළුවන්ද?', 'Can I add my photo and logo?'), L('ඔව්. Design වලට photo upload කරලා කපන්න, filter දාන්න පුළුවන්. ප්‍රශ්න පත්‍රවලට ආයතනයේ logo එක Design tab එකෙන් දාන්න.', 'Yes. Upload a photo to a design, then crop it or add a filter. Add your institute logo to a paper from the Design tab.')],
  [L('Phone එකෙන් පාවිච්චි කරන්න පුළුවන්ද?', 'Does it work on a phone?'), L('පුළුවන්. හැබැයි දිග ප්‍රශ්න පත්‍රයක් හදන්න computer එකක් පහසුයි.', 'Yes, though a computer is more comfortable for a long paper.')],
  [L('හදපු දේවල් save වෙනවද?', 'Is my work saved?'), L('ඔව්, ඔබේ account එකේ save වෙනවා. පස්සේ ඇවිත් වෙනස් කරලා ආයෙත් download කරන්න පුළුවන්. වැදගත් ඒවා ඔබේ computer එකේත් තියාගන්න.', 'Yes, in your account, so you can return, change it and download it again. Keep your own copy of anything important.')],
  [L('Password එක අමතක වුණොත්?', 'What if I forget my password?'), L('දැනට site එකෙන්ම password reset කරන්න බැහැ. WhatsApp එකෙන් අපිට කියන්න.', 'The site cannot reset passwords yet. Please message us on WhatsApp.')],
]

const contactLine = L('WhatsApp එකෙන් අපිට කියන්න: ', 'Message us on WhatsApp: ')

// Each page is a list of [heading, paragraphs]; a paragraph that is a list becomes bullet points.
export const TEXT = {
  about: [
    ['', [L('RawDesign කියන්නේ ලංකාවේ ගුරුවරුන්ට, විශේෂයෙන් tuition පන්ති කරන අයට හදපු design studio එකක්.', 'RawDesign is a design studio made for teachers in Sri Lanka, especially those who run tuition classes.'),
      L('Design දන්න කෙනෙක් හොයන්නේ නැතුව, සිංහලෙන්ම, විනාඩි කිහිපයකින් paper එකක් හෝ post එකක් හදාගන්න පුළුවන් වෙන්න ඕන කියන එක තමයි අපේ අරමුණ.', 'The aim is simple: make a paper or a post in Sinhala, in minutes, without needing a designer.')]],
    [L('මෙතන කරන්න පුළුවන් දේ', 'What you can do here'), [[
      L('විභාග විලාසයේ ප්‍රශ්න පත්‍ර, Word හෝ PDF විදිහට', 'Exam-style question papers, as Word or PDF'),
      L('ලකුණු බෙදීමත් එක්ක marking scheme', 'Marking schemes with the marks breakdown'),
      L('ඔබේම ප්‍රශ්න බැංකුවක්', 'Your own question bank'),
      L('Tute කවර, class post, story, thumbnail සහ සහතික', 'Tute covers, class posts, stories, thumbnails and certificates'),
      L('Photo කපන්න, සකසන්න සහ design එකට දාන්න', 'Crop, adjust and place photos'),
      L('Singlish වලින් සිංහල typing සහ පරණ FM font Unicode කිරීම', 'Singlish typing and old FM font to Unicode')]]],
  ],
  help: [
    [L('පටන් ගන්න', 'Getting started'), [L('Register එක ඔබලා නම, phone number එක, email සහ අකුරු 8කට වැඩි password එකක් දෙන්න. එහෙම වුණාම ඔබේ මුල් පිටුව විවෘත වෙනවා.', 'Press Register and give your name, phone number, email and a password of at least 8 characters. Your home page then opens.')]],
    [L('ප්‍රශ්න පත්‍රයක් හදන්න', 'Make a question paper'), [[
      L('“ප්‍රශ්න පත්‍ර” ඔබලා ශ්‍රේණිය, විෂය සහ template එකක් තෝරන්න.', 'Open “Papers” and choose a grade, subject and template.'),
      L('“මුල් කොටස” tab එකේ පාසල, විභාගය, කාලය ලියන්න.', 'Fill in the school, exam and time in the header tab.'),
      L('“ප්‍රශ්න” tab එකේ ප්‍රශ්න ලියන්න. Word වලින් copy කරලා එක පාර paste කරන්නත් පුළුවන්.', 'Write questions in the questions tab, or paste many at once from Word.'),
      L('පරණ paper එකක් තියෙනවා නම් “Word / PDF upload” එකෙන් දාන්න. බැංකුවේ ප්‍රශ්න තියෙනවා නම් “ඉබේ හැදෙන paper” එකෙන් ශ්‍රේණිය, පාඩම, ගණන දෙන්න විතරයි.', 'If you have an old paper, bring it in with “Word / PDF upload”. If your bank has questions, “Automatic paper” only needs the grade, lesson and how many.'),
      L('“පිළිතුරු” tab එකේ පිළිතුරු ලියන්න. Marking scheme එක ඉබේම හැදෙනවා.', 'Write the answers in the “Marking” tab. The marking scheme makes itself.'),
      L('“බැංකුව” tab එකෙන් ප්‍රශ්න save කරගන්න, පරණ ප්‍රශ්න ආයෙත් ගන්න.', 'Save questions, and bring back old ones, in the “Bank” tab.'),
      L('“Design” tab එකේ header විලාසය, පාට, රාමුව, අකුරු සහ logo තෝරන්න.', 'Choose the header style, colour, border, font and logo in the Design tab.'),
      L('“සරසන්න” tab එකෙන් icons, stickers, පින්තූර දාලා ඇදලා තියන්න.', 'Add icons, stickers and pictures from the decorate tab and drag them into place.'),
      L('උඩ තියෙන Word හෝ PDF ඔබන්න. PDF ගද්දී printer එක විදිහට “Save as PDF” තෝරන්න.', 'Press Word or PDF at the top. For PDF, choose “Save as PDF” as the printer.')]]],
    [L('Post හෝ cover එකක් හදන්න', 'Make a post or cover'), [[
      L('“Templates” වලින් design එකක් තෝරලා පාට තෝරන්න.', 'Pick a design under “Templates” and choose its colours.'),
      L('අකුරු වෙනස් කරන්න දෙපාරක් ඔබන්න. Photo එක මාරු කරන්න ඒක උඩ දෙපාරක් ඔබන්න.', 'Double-click text to change it, or double-click the sample photo to use yours.'),
      L('“Download” ඔබලා PNG, JPG හෝ PDF ගන්න.', 'Press “Download” for PNG, JPG or PDF.')]]],
    [L('ප්‍රශ්නයක් තියෙනවද?', 'Still stuck?'), [contactLine]],
  ],
  privacy: [
    ['', [L('මේ පිටුවෙන් කියන්නේ RawDesign එක ඔබේ මොන තොරතුරු තියාගන්නවද, ඇයි, සහ ඔබට ඒ ගැන මොනවා කරන්න පුළුවන්ද කියන එක.', 'This page explains what RawDesign keeps about you, why, and what you can do about it.')]],
    [L('අපි තියාගන්න දේ', 'What we keep'), [[
      L('Account විස්තර: නම, phone number එක, email ලිපිනය, සහ password එකේ hash එකක් (password එකම තියාගන්නේ නැහැ). Phone number එක පාවිච්චි කරන්නේ trial එක එක පාරක් දෙන්න සහ account එක ගැන ඔබට කතා කරන්න.', 'Account details: your name, phone number, email address and a hash of your password (not the password itself). The phone number is used to give one trial per person and to contact you about your account.'),
      L('ඔබ save කරන designs සහ ප්‍රශ්න පත්‍ර, ඒවායේ අකුරු සහ පින්තූර.', 'The designs and papers you save, with their text and pictures.'),
      L('ඔබ මතක තියාගන්න කියපු පන්තියේ නම, විෂය, ශ්‍රේණිය සහ paper design එක. ප්‍රශ්න බැංකුවේ ඔබ දාන ප්‍රශ්න.', 'The class name, subject, grade and paper design you ask us to remember, and the questions in your question bank.'),
      L('ඔබ upload කරන පින්තූර, brand kit එකේ පාට සහ logo.', 'Pictures you upload, and the colours and logo in your brand kit.'),
      L('ප්‍රශ්න ගන්න හෝ convert කරන්න දෙන Word / PDF files අපි තියාගන්නේ නැහැ. ඒවා ඔබේ browser එකේම කියවනවා. ඒවායින් ඔබ paper එකට ගත්ත ප්‍රශ්න සහ පින්තූර විතරක් save වෙනවා.', 'We do not keep the Word and PDF files you give for questions or for converting. They are read in your own browser; only the questions and pictures you take into a paper are saved.'),
      L('මාසෙට කරපු downloads සහ AI පින්තූර ගණන, සහ Pro කල් ඉවර වෙන දිනය.', 'Your monthly download and AI picture counts, and when Pro ends.'),
      L('අන්තිමට site එක විවෘත කරපු වෙලාව. දැනට කී දෙනෙක් පාවිච්චි කරනවද කියලා බලන්න.', 'When you last had the site open, so we can see how many people are using it.'),
      L('ක්‍රියාකාරකම් සටහනක්: register, login, save, delete, upload, download සහ AI පින්තූර හදපු වෙලාව. මාස 12කින් ඉබේම මැකෙනවා.', 'An activity log: when you registered, signed in, saved, deleted, uploaded, downloaded or made an AI picture. It is deleted after 12 months.'),
      L('තාක්ෂණික සටහන්: save, download, login වගේ ඉල්ලීම් සාර්ථක වුණාද අසාර්ථක වුණාද කියලා. ඔබේ ලියවිලිවල අන්තර්ගතය මේවාට යන්නේ නැහැ. දවස් 30කින් මැකෙනවා.', 'Technical records: whether requests such as save, download and sign in worked or failed. They hold none of the content of your work and are deleted after 30 days.'),
      L('Pro සඳහා කරපු ගෙවීම් සටහන්: මුදල, දිනය සහ ගෙවපු ක්‍රමය. Card විස්තර අපි තියාගන්නේ නැහැ.', 'Records of Pro payments: the amount, date and method. We keep no card details.')]]],
    [L('ඔබේ browser එකේ තියෙන දේ', 'What stays in your browser'), [L('Login වෙලා ඉන්න තියෙන token එකක්, තෝරපු භාෂාව සහ අන්තිමට විවෘත කරපු file එක. Advertising හෝ tracking cookies අපි පාවිච්චි කරන්නේ නැහැ.', 'A sign-in token, your chosen language and the last file you opened. We use no advertising or tracking cookies.')]],
    [L('පාවිච්චි කරන හැටි', 'How we use it'), [L('ඔබේ account එක සහ වැඩ පෙන්වන්න, downloads සීමාව ගණන් කරන්න, Pro දෙන්න සහ උදව් කරන්න විතරයි. ඔබේ තොරතුරු විකුණන්නේ නැහැ.', 'Only to run your account and show your work, count download limits, provide Pro and help you. We do not sell your information.')]],
    [L('වෙනත් සේවා', 'Other services involved'), [[
      L('Database එක MongoDB Atlas cloud සේවාවේ, සහ site එක hosting සමාගමක server එකක. ඒවා ලංකාවෙන් පිට වෙන්න පුළුවන්.', 'Data is stored with MongoDB Atlas, and the site runs on a hosting company’s server. Either may be outside Sri Lanka.'),
      L('Voice typing පාවිච්චි කළොත් ඔබේ හඬ browser එකේ speech සේවාවට (උදා: Google) යනවා. අපි හඬ තියාගන්නේ නැහැ.', 'If you use voice typing, your browser’s speech service (for example Google) receives the audio. We do not keep it.'),
      L('AI පින්තූර tool එක පාවිච්චි කළොත් ඔබ ලියන විස්තරය සහ දෙන පින්තූරය Google Gemini වෙත යවනවා.', 'If you use the AI picture tool, your description and any reference picture are sent to Google Gemini.')]]],
    [L('සිසුන්ගේ විස්තර', 'Students’ details'), [L('සිසුන්ගේ නම්, ලකුණු හෝ photo design එකකට දාන්න කලින් ඔවුන්ගේ (බාල වයස්කරුවන්ගේ නම් දෙමාපියන්ගේ) අවසරය ගන්න. ඒක ඔබේ වගකීමක්.', 'Before putting a student’s name, marks or photo on a design, get their permission, or a parent’s for a child. That is your responsibility.')]],
    [L('ඔබේ අයිතිවාසිකම්', 'Your choices and rights'), [L('ඔබේ වැඩ සහ uploads ඕන වෙලාවක ඔබටම මකන්න පුළුවන්. Account එකම මකන්න, ඔබේ තොරතුරුවල පිටපතක් ගන්න, හෝ වැරදි විස්තරයක් හදන්න ඕන නම් අපිට කියන්න. ශ්‍රී ලංකාවේ 2022 අංක 9 දරන පුද්ගලික දත්ත ආරක්ෂණ පනත (2025 සංශෝධනය සමඟ) යටතේ ඔබට අයිති අයිතිවාසිකම් අපි ගරු කරනවා.', 'You can delete your work and uploads at any time. Ask us to delete your account, send you a copy of your information or correct it. We respect your rights under Sri Lanka’s Personal Data Protection Act, No. 9 of 2022, as amended in 2025.'), contactLine]],
    [L('වෙනස්කම්', 'Changes'), [L('මේ ප්‍රතිපත්තිය වෙනස් වුණොත් මේ පිටුවේ අලුත් දිනයක් එක්ක පළ කරනවා.', 'If this policy changes, the new version appears here with a new date.')]],
    [L('පින්තූර කොච්චර කල් තියෙනවද', 'How long pictures are kept'), [L('Database එක කුඩාව තියාගන්න “මගේ uploads” වල පරණ පින්තූර ඉබේම මැකෙන්න පුළුවන්. එහෙම on කරලා නම් කල් ගණන uploads පිටුවේ පේනවා. Save කරපු papers සහ designs ඇතුළේ තියෙන පින්තූර මැකෙන්නේ නැහැ. ඕන පින්තූරවල copy එකක් ඔබේ computer එකේ තියාගන්න.', 'To keep the database small, old pictures in “My uploads” may be removed automatically. When that is on, the uploads page says after how long. Pictures inside saved papers and designs stay. Keep your own copy of pictures you need.')]],
  ],
  terms: [
    ['', [L('RawDesign පාවිච්චි කිරීමෙන් ඔබ මේ කොන්දේසිවලට එකඟ වෙනවා.', 'By using RawDesign you agree to these terms.')]],
    [L('Account එක', 'Your account'), [L('නිවැරදි විස්තර දෙන්න, password එක රහසිගතව තියාගන්න. Account එකෙන් වෙන දේවල් ඔබේ වගකීමයි. එක account එකක් එක්කෙනෙකුට.', 'Give correct details and keep your password private. You are responsible for what happens under your account, which is for one person.')]],
    [L('ඔබේ වැඩවල අයිතිය', 'Who owns your work'), [L('ඔබ ලියන අකුරු, දාන පින්තූර සහ හදන papers / designs ඔබේ. ඒවා ඔබේ පන්තිවලට සහ දැන්වීම්වලට නිදහසේ පාවිච්චි කරන්න. ඔබේ වැඩ save කරලා පෙන්වන්න ඕන තරම් අවසරයක් විතරක් අපිට දෙනවා.', 'Your text, your pictures and the papers and designs you make are yours to use for your classes and advertising. You give us only the permission needed to store and show them to you.')]],
    [L('Templates සහ icons', 'Templates and icons'), [L('Site එකේ templates සහ icons ඔබේ හදන දේවල පාවිච්චි කරන්න පුළුවන්. ඒවා template විදිහටම විකුණන්න හෝ වෙන design සේවාවකට copy කරන්න බැහැ.', 'You may use our templates and icons in what you make. You may not resell them as templates or copy them into another design service.')]],
    [L('තහනම් පාවිච්චිය', 'What is not allowed'), [[
      L('අයිතිය නැති පින්තූර, අකුරු හෝ පත්‍ර පාවිච්චි කිරීම', 'Using pictures, text or papers you have no right to use'),
      L('විභාග දෙපාර්තමේන්තුවේ හෝ වෙන ආයතනයක නිල පත්‍රයක් ලෙස පෙනෙන්න හැදීම', 'Making something pass as an official paper of the Department of Examinations or any other body'),
      L('අසභ්‍ය, වෛරී, හිංසනීය හෝ නීති විරෝධී දේවල් හැදීම', 'Making obscene, hateful, harassing or unlawful material'),
      L('Site එකට හානි කිරීමට හෝ සීමා මඟ හැරීමට උත්සාහ කිරීම', 'Trying to damage the site or get round its limits')]]],
    [L('සේවාව', 'The service'), [L('ප්‍රශ්න පත්‍රයක් බෙදන්න කලින් අකුරු, පිළිතුරු සහ පිටු පිරිසැලසුම ඔබම පරීක්ෂා කරන්න. Site එක හැම වෙලාවෙම නොනවත්වා වැඩ කරයි කියා අපි සහතික වෙන්නේ නැහැ. කොන්දේසි කඩ කරන account එකක් නවත්වන්න අපිට පුළුවන්.', 'Check the text, answers and layout yourself before handing out a paper. We cannot promise the site will never be unavailable. We may suspend an account that breaks these terms.')]],
    [L('නීතිය', 'Law'), [L('මේ කොන්දේසිවලට ශ්‍රී ලංකාවේ නීතිය අදාළ වෙනවා.', 'Sri Lankan law applies to these terms.')]],
  ],
  refund: [
    ['', [L('Account එක සහ නොමිලේ plan එක පාවිච්චි කරලා බලලා Pro ගන්න.', 'Please try the free plan before buying Pro.')]],
    [L('මුදල් ආපසු දෙන අවස්ථා', 'When we refund'), [[
      L(`Pro ගෙවලා දින ${REFUND_DAYS}ක් ඇතුළත ඉල්ලුවොත්, ඒ කාලයේ Pro download පාවිච්චිය ඉතා අඩු නම්.`, `You ask within ${REFUND_DAYS} days of paying and have made very little use of Pro.`),
      L('එකම ගෙවීම දෙපාරක් වුණොත්, දෙවැනි එක සම්පූර්ණයෙන්.', 'You paid twice: the second payment is returned in full.'),
      L('අපේ දෝෂයක් නිසා Pro පාවිච්චි කරන්න බැරි වුණොත් සහ අපිට ඒක හදන්න බැරි නම්.', 'A fault on our side stops you using Pro and we cannot fix it.')]]],
    [L('ආපසු නොදෙන අවස්ථා', 'When we do not'), [L(`දින ${REFUND_DAYS}කට පස්සේ, හෝ කොන්දේසි කඩ කිරීම නිසා account එක නවත්වපු විට.`, `After ${REFUND_DAYS} days, or when an account was suspended for breaking the terms.`)]],
    [L('ඉල්ලන හැටි', 'How to ask'), [L(`ඔබේ email ලිපිනය, ගෙවපු දිනය සහ රිසිට් එක WhatsApp එකෙන් එවන්න. වැඩ කරන දින ${REFUND_REPLY_DAYS}ක් ඇතුළත පිළිතුරු දෙනවා.`, `Send your email address, the date you paid and the receipt on WhatsApp. We answer within ${REFUND_REPLY_DAYS} working days.`), contactLine]],
  ],
}
