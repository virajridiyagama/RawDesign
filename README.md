# RawDesign

ගුරුවරුන්ට ප්‍රශ්න පත්‍ර, cover පිටු සහ post design හදන MERN app එකක්. (නම වෙනස් කරන්න: `client/src/brand.jsx` සහ `client/index.html`.)

## තියෙන දේවල්
- Voice typing: papers editor එකේ mic එකෙන් සිංහල / English කතා කරලා ලියන්න (browser එකේ speech service එක; Chrome හොඳයි, https හරි localhost හරි ඕන)
- Singlish → සිංහල typing (space ගැහුවම; Ctrl+M වලින් English/සිංහල මාරු වේ)
- FM Abhaya → Unicode converter
- ප්‍රශ්න පත්‍ර: A/L, O/L, වාර පරීක්ෂණ, tute සහ ප්‍රාථමික; බහුවරණ, ව්‍යුහගත, රචනා, කෙටි, හිස්තැන්, හරි/වැරදි, යා කිරීම; පින්තූර, භාග/වර්ගමූල (`$\frac{a}{b}$`), A4 preview, Word සහ PDF
- සිංහල / English UI (පරිවර්තන: `client/src/i18n.js`)
- Design editor: drag & drop, layers, undo, පිටු කිහිපයක්, present, autosave; cover, post, story, presentation, thumbnail, සහතික templates; PNG, JPG, PDF
- Photo tools: filters 14ක්, එළිය/පාට/පැහැදිලි sliders, කපන්න, මකන්න, එක පාට පසුබිම මකන්න, ලප අයින් කරන්න, sticker දාර, shadow, glow, blend, අතින් අඳින්න
- Papers: ඕන තරම් පිටු (අලුත් / හිස් පිටු), header විලාස 13, රාමු, අකුරු වර්ග, logo, ඇදලා තියන icons / stickers / පින්තූර
- Design templates 136ක් (`client/src/studio/gallery.js` සහ `model.js`): මාතෘකාවෙන් හොයන්න, පාට කට්ටල 20කින් තෝරන්න; ඔක්කොම මේ app එකටම ඇඳපු ඒවා
- A/L Physics templates 4ක් (`client/src/paper/physics.js`, රූප `figures.js`): II සම්පූර්ණ, II A, II B (ප්‍රශ්න 05 / පිටුව 9 සිට), I. Header විලාසය `adv`
- A/L Chemistry (`chemistry.js`: II A + B + C, II A, II B + C, I) සහ Combined Maths (`maths.js`: I, II, A කොටස, B කොටස) templates, එකම `adv` header එකෙන්
- "Paper හදන හැටි" guide පිටුව: `#/guide` (`client/src/Guide.jsx`, පින්තූර `client/public/guide/`). Editor එකේ පෙනුම වෙනස් කළොත් ඒ පින්තූරත් අලුත් කරන්න
- Pro: සීමාවක් නැති downloads, brand kit, resize, photo background අයින් කිරීම (එක පාට පසුබිම්), පසුබිම නැති / 2x PNG
- Papers: 1 – 13 ශ්‍රේණි වලට template 30ක් පමණ, විෂය සහ ශ්‍රේණිය තෝරාගෙන; කවි/ඡේද, වචන කොටු, වගු, ලියන ඉඩ
- මගේ uploads: account එකේ save වෙන photo library එකක් (එක් කෙනෙකුට 60)
- AI පින්තූර: Google Gemini API (`.env` එකේ `GEMINI_API_KEY` දැම්මම විතරයි on වෙන්නේ; පින්තූරයකට Google මුදල් අය කරයි; `AI_FREE_LIMIT` / `AI_PRO_LIMIT` මාසික සීමා)
- Account, save, මාසික නොමිලේ download සීමාව, admin page එකෙන් Pro දීම

## Run කරන හැටි
Node 22.9+ සහ MongoDB (Atlas free tier එකක් ප්‍රමාණවත්) ඕන.

```bash
npm install
cp .env.example .env      # MONGODB_URI සහ JWT_SECRET දාන්න
npm run build
npm start                 # http://localhost:4000
```

Develop කරද්දී terminal දෙකක: `npm run dev:server` සහ `npm run dev:client`.

Admin වෙන්න: මුලින් site එකේ register වෙලා, `npm run make-admin -- oyage@email.com`.

## Host කිරීම (Render)
Git repo එකකට push කර "Web Service" එකක් හදන්න. Build: `npm install && npm run build`. Start: `npm start`.
Environment: `MONGODB_URI`, `JWT_SECRET`, `FREE_LIMIT`, `GEMINI_API_KEY`, `AI_FREE_LIMIT`, `AI_PRO_LIMIT`.

## Payments
Online gateway එකක් තවම නැහැ. Customer bank transfer / eZ Cash වලින් ගෙවා slip එක WhatsApp කරයි; Admin page එකෙන් `+30 days` ඔබන්න.

## දැනගත යුතු සීමා
- API tests (`npm test`) memory එකේ fake database එකකින් run වේ. **සැබෑ MongoDB එකක තවම test කර නැහැ.**
- Free download සීමාව Word එකට server එකේදී බලපායි. PNG/PDF සහ Pro design tools (brand kit හැර) browser එකේ වැඩ කරන නිසා දැනුමක් තියෙන කෙනෙකුට මඟහැරිය හැක.
- PDF: print window එකේ "Save as PDF" තෝරන්න.
- Word file එක Windows වල Nirmala UI font එක use කරයි.
- Forgot password නැහැ.
- AI photo → text තවම නැහැ.

## Licences
FM converter: `sinhala-unicode-coverter` (MIT). Fonts: Noto Sans Sinhala, Noto Serif Sinhala, Gemunu Libre, Abhaya Libre, Yaldevi, Stick No Bills, Figtree, Bricolage Grotesque, DM Serif Display, Caveat, Maname, Great Vibes, Playfair Display (SIL OFL). Ready-made photos: CC0, listed in `client/public/photos/SOURCES.md`.

## Hosting and updates

The host runs `npm install --include=dev && npm run build`, then `npm start` (Node 22.9 or newer).

Set these on the host, never in the repository: `MONGODB_URI`, `JWT_SECRET`, `FREE_LIMIT`. The host supplies `PORT`.

In MongoDB Atlas, Network Access must allow the host's address.

To publish a change, run `update.cmd`: it tests, builds, commits and pushes. A host connected to the repository then redeploys by itself.
