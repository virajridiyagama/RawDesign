import { ask, choose, figure, group, point } from './sample.js'

// Our own sample questions for the A/L Chemistry layouts, with their answers. To be typed over.
export const chemMcq = (t) => [
  choose(t('ප්‍රධාන ක්වොන්ටම් අංකය n = 3 වන ශක්ති මට්ටමේ තිබිය හැකි උපරිම ඉලෙක්ට්‍රෝන ගණන කීය ද?', 'What is the maximum number of electrons in the energy level with principal quantum number n = 3?'), ['2', '8', '10', '18', '32'], 4),
  choose(t('වැඩි ම විද්‍යුත් සෘණතාව ඇති මූලද්‍රව්‍යය කුමක් ද?', 'Which element has the highest electronegativity?'), ['$\\ce{N}$', '$\\ce{O}$', '$\\ce{F}$', '$\\ce{Cl}$', '$\\ce{S}$'], 3),
  choose(t('$\\ce{CaCO_3}$ මවුල 0.25 ක ස්කන්ධය කීය ද? (Ca = 40, C = 12, O = 16)', 'What is the mass of 0.25 mol of $\\ce{CaCO_3}$? (Ca = 40, C = 12, O = 16)'), ['10 g', '20 g', '25 g', '40 g', '100 g'], 3),
  choose(t('$\\ce{NH_3}$ අණුවේ හැඩය කුමක් ද?', 'What is the shape of the $\\ce{NH_3}$ molecule?'), t(['රේඛීය', 'ත්‍රිකෝණාකාර පිරමීඩීය', 'තලීය ත්‍රිකෝණාකාර', 'චතුස්තලීය', 'කෝණික'], ['Linear', 'Trigonal pyramidal', 'Trigonal planar', 'Tetrahedral', 'Angular']), 2),
  choose(t('25 °C දී 0.010 mol $\\ce{dm^{-3}}$ $\\ce{NaOH}$ ද්‍රාවණයක pH අගය කීය ද?', 'What is the pH of a 0.010 mol $\\ce{dm^{-3}}$ solution of $\\ce{NaOH}$ at 25 °C?'), ['2', '7', '10', '12', '14'], 4),
  choose(t('$\\ce{KMnO_4}$ හි Mn වල ඔක්සිකරණ අංකය කීය ද?', 'What is the oxidation number of Mn in $\\ce{KMnO_4}$?'), ['+2', '+4', '+5', '+6', '+7'], 5),
  choose(t('ඇමෝනීය $\\ce{AgNO_3}$ සමඟ රිදී කැඩපතක් ලබා දෙන සංයෝගය කුමක් ද?', 'Which compound gives a silver mirror with ammoniacal $\\ce{AgNO_3}$?'), ['$\\ce{CH_3CH_2OH}$', '$\\ce{CH_3COCH_3}$', '$\\ce{CH_3CHO}$', '$\\ce{CH_3COOH}$', '$\\ce{CH_3COOCH_3}$'], 3),
  choose(t('300 K සහ $1.0 × 10^{5}$ Pa හි දී පරිපූර්ණ වායු මවුල 2 ක පරිමාව ආසන්න වශයෙන් කීය ද?', 'What is the approximate volume of 2 mol of an ideal gas at 300 K and $1.0 × 10^{5}$ Pa?'), ['5 $\\ce{dm^3}$', '12 $\\ce{dm^3}$', '25 $\\ce{dm^3}$', '50 $\\ce{dm^3}$', '100 $\\ce{dm^3}$'], 4),
]
export const chemMulti = (t) => [
  { ...choose(t('හැලජන පිළිබඳ ව නිවැරදි ප්‍රකාශය/ප්‍රකාශ කුමක් ද?', 'Which statement(s) about the halogens is/are correct?'), undefined, 1), statements: t(['$\\ce{Cl_2}$ මගින් $\\ce{Br^{-}}$ අයන ඔක්සිකරණය කරයි.', 'විද්‍යුත් සෘණතාව වැඩි ම මූලද්‍රව්‍යය F වේ.', 'කාණ්ඩයේ පහළට තාපාංකය අඩු වේ.', '$\\ce{HF}$ ජලයේ දී $\\ce{HCl}$ ට වඩා ප්‍රබල අම්ලයකි.'], ['$\\ce{Cl_2}$ oxidises $\\ce{Br^{-}}$ ions.', 'F is the most electronegative element.', 'The boiling point falls down the group.', 'In water $\\ce{HF}$ is a stronger acid than $\\ce{HCl}$.']) },
  { ...choose(t('උත්ප්‍රේරකයක් පිළිබඳ ව නිවැරදි ප්‍රකාශය/ප්‍රකාශ කුමක් ද?', 'Which statement(s) about a catalyst is/are correct?'), undefined, 5), statements: t(['අඩු සක්‍රියන ශක්තියක් සහිත මාර්ගයක් සපයයි.', 'සමතුලිතතා නියතය වෙනස් කරයි.', 'ඉදිරි සහ ආපසු ප්‍රතික්‍රියා දෙකම වේගවත් කරයි.', 'ප්‍රතික්‍රියාවේ $ΔH$ වැඩි කරයි.'], ['It gives a path with a lower activation energy.', 'It changes the equilibrium constant.', 'It speeds up both the forward and the backward reaction.', 'It increases $ΔH$ of the reaction.']) },
]
export const chemPair = (t) => [
  { ...choose(t('$\\ce{NaCl}$ ජලීය ද්‍රාවණයක් විද්‍යුතය සන්නයනය කරයි.', 'Aqueous $\\ce{NaCl}$ conducts electricity.'), undefined, 1), answer: t('ද්‍රාවණයේ නිදහසේ චලනය විය හැකි අයන ඇත.', 'The solution contains ions that are free to move.') },
  { ...choose(t('එතනෝල්වල තාපාංකය ඩයිමීතයිල් ඊතර්වල තාපාංකයට වඩා වැඩි ය.', 'The boiling point of ethanol is higher than that of dimethyl ether.'), undefined, 3), answer: t('එතනෝල්වල මවුලික ස්කන්ධය ඩයිමීතයිල් ඊතර්වල මවුලික ස්කන්ධයට වඩා වැඩි ය.', 'The molar mass of ethanol is higher than that of dimethyl ether.') },
]

// Part A: answered on the paper itself.
export const chemA = (t) => [
  ask(t('පරමාණුක ව්‍යුහය සහ බන්ධන පිළිබඳ පහත ප්‍රශ්නවලට පිළිතුරු සපයන්න.', 'Answer these questions on atomic structure and bonding.'), '100', [
    group(t('වරහන් තුළ දී ඇති ගුණය වැඩි වන පිළිවෙළට සකසන්න.', 'Arrange in increasing order of the property given in brackets.'), [
      point(t('Na, Mg, Al (පළමු අයනීකරණ ශක්තිය)', 'Na, Mg, Al (first ionisation energy)'), 'Na < Al < Mg', '8', { lines: 1 }),
      point(t('$\\ce{CH_4}$, $\\ce{NH_3}$, $\\ce{H_2O}$ (බන්ධන කෝණය)', '$\\ce{CH_4}$, $\\ce{NH_3}$, $\\ce{H_2O}$ (bond angle)'), '$\\ce{H_2O}$ < $\\ce{NH_3}$ < $\\ce{CH_4}$', '8', { lines: 1 }),
      point(t('$\\ce{O^{2-}}$, $\\ce{F^{-}}$, $\\ce{Na^{+}}$ (අයනික අරය)', '$\\ce{O^{2-}}$, $\\ce{F^{-}}$, $\\ce{Na^{+}}$ (ionic radius)'), '$\\ce{Na^{+}}$ < $\\ce{F^{-}}$ < $\\ce{O^{2-}}$', '8', { lines: 1 })]),
    group(t('නයිට්‍රේට් අයනය, $\\ce{NO_3^{-}}$ සලකන්න.', 'Consider the nitrate ion, $\\ce{NO_3^{-}}$.'), [
      point(t('වඩාත් පිළිගත හැකි ලුවිස් ව්‍යුහය අඳින්න.', 'Draw the most acceptable Lewis structure.'), t('මැද N. එක් O එකකට ද්විත්ව බන්ධනයක්, අනෙක් O දෙකට තනි බන්ධන. N මත +1, තනි බන්ධන සහිත O මත −1 බැගින්.', 'N in the centre, a double bond to one O and single bonds to the other two. +1 on N and −1 on each singly bonded O.'), '10', { lines: 5, fill: 'box' }),
      point(t('සම්ප්‍රයුක්ත ව්‍යුහ ගණන කීය ද?', 'How many resonance structures are there?'), '3', '8', { lines: 1 }),
      point(t('N පරමාණුව වටා හැඩය සහ N හි මුහුම්කරණය ලියන්න.', 'Write the shape around the N atom and the hybridisation of N.'), t('තලීය ත්‍රිකෝණාකාර, $\\ce{sp^2}$', 'Trigonal planar, $\\ce{sp^2}$'), '12', { lines: 2 })]),
    group(t('Cr හි පරමාණුක ක්‍රමාංකය 24 කි.', 'The atomic number of Cr is 24.'), [
      point(t('Cr හි ඉලෙක්ට්‍රෝන වින්‍යාසය ලියන්න.', 'Write the electronic configuration of Cr.'), '$\\ce{1s^2 2s^2 2p^6 3s^2 3p^6 3d^5 4s^1}$', '10', { lines: 1 }),
      point(t('Cr පරමාණුවක ඇති වියුග්ම ඉලෙක්ට්‍රෝන ගණන කීය ද?', 'How many unpaired electrons does a Cr atom have?'), '6', '8', { lines: 1 }),
      point(t('Cr හි ඉහළ ම ඔක්සිකරණ අංකය සහ එය පෙන්වන සංයෝගයක් ලියන්න.', 'Write the highest oxidation number of Cr and a compound that shows it.'), '+6, $\\ce{K_2Cr_2O_7}$', '10', { lines: 1 })]),
    point(t('$\\ce{H_2O}$ හි තාපාංකය $\\ce{H_2S}$ හි තාපාංකයට වඩා වැඩි වන්නේ ඇයි?', 'Why is the boiling point of $\\ce{H_2O}$ higher than that of $\\ce{H_2S}$?'), t('$\\ce{H_2O}$ අණු අතර ප්‍රබල හයිඩ්‍රජන් බන්ධන ඇත. $\\ce{H_2S}$ අණු අතර ඇත්තේ දුර්වල අන්තර් අණුක බල ය.', 'There are strong hydrogen bonds between $\\ce{H_2O}$ molecules. The forces between $\\ce{H_2S}$ molecules are weaker.'), '18', { lines: 3 })]),
  ask(t('X යනු නිල් පැහැති සජල ලවණයකි. X හි ජලීය ද්‍රාවණයකට\n• $\\ce{NH_3(aq)}$ ස්වල්පයක් එක් කළ විට ලා නිල් අවක්ෂේපයක් ද, වැඩිපුර එක් කළ විට තද නිල් ද්‍රාවණයක් ද ලැබේ.\n• තනුක $\\ce{HCl}$ සහ $\\ce{BaCl_2(aq)}$ එක් කළ විට සුදු අවක්ෂේපයක් ලැබේ.', 'X is a blue hydrated salt. When an aqueous solution of X is treated with\n• a little $\\ce{NH_3(aq)}$, a pale blue precipitate forms; with excess it gives a deep blue solution.\n• dilute $\\ce{HCl}$ and $\\ce{BaCl_2(aq)}$, a white precipitate forms.'), '100', [
    point(t('X හි අඩංගු කැටායනය සහ ඇනායනය හඳුනා ගන්න.', 'Identify the cation and the anion in X.'), '$\\ce{Cu^{2+}}$, $\\ce{SO_4^{2-}}$', '16', { lines: 2 }),
    group(t('$\\ce{NH_3(aq)}$ සමඟ ලැබෙන', 'For the reaction with $\\ce{NH_3(aq)}$ write'), [
      point(t('ලා නිල් අවක්ෂේපයේ සූත්‍රය ලියන්න.', 'the formula of the pale blue precipitate.'), '$\\ce{Cu(OH)_2}$', '12', { lines: 1 }),
      point(t('තද නිල් ද්‍රාවණයේ ඇති සංකීර්ණ අයනයේ සූත්‍රය ලියන්න.', 'the formula of the complex ion in the deep blue solution.'), '$\\ce{[Cu(NH_3)_4]^{2+}}$', '12', { lines: 1 }),
      point(t('එම සංකීර්ණ අයනයේ IUPAC නාමය ලියන්න.', 'the IUPAC name of that complex ion.'), 'tetraamminecopper(II) ion', '12', { lines: 1 })]),
    point(t('සුදු අවක්ෂේපය සෑදීම සඳහා තුලිත අයනික සමීකරණය ලියන්න.', 'Write the balanced ionic equation for the formation of the white precipitate.'), '$\\ce{Ba^{2+}(aq) + SO_4^{2-}(aq)} → \\ce{BaSO_4(s)}$', '14', { lines: 2 }),
    group(t('X හි ද්‍රාවණයකට වැඩිපුර $\\ce{KI(aq)}$ එක් කරනු ලැබේ.', 'Excess $\\ce{KI(aq)}$ is added to a solution of X.'), [
      point(t('සිදුවන ප්‍රතික්‍රියාවේ තුලිත අයනික සමීකරණය ලියන්න.', 'Write the balanced ionic equation for the reaction.'), '$\\ce{2Cu^{2+} + 4I^{-}} → \\ce{2CuI + I_2}$', '18', { lines: 2 }),
      point(t('සෑදෙන $\\ce{I_2}$ ප්‍රමාණය සෙවීමට භාවිත කරන අනුමාපකය සහ දර්ශකය නම් කරන්න.', 'Name the titrant and the indicator used to find the amount of $\\ce{I_2}$ formed.'), t('$\\ce{Na_2S_2O_3}$ ද්‍රාවණය, පිෂ්ට', '$\\ce{Na_2S_2O_3}$ solution, starch'), '16', { lines: 2 })])]),
  ask(t('නියත උෂ්ණත්වයක දී $\\ce{A + B} → \\ce{C}$ ප්‍රතික්‍රියාවේ ආරම්භක ශීඝ්‍රතාව මැනීමෙන් ලැබුණු ප්‍රතිඵල පහත දැක්වේ. (සාන්ද්‍රණ mol $\\ce{dm^{-3}}$ වලින් ද, ශීඝ්‍රතා mol $\\ce{dm^{-3} s^{-1}}$ වලින් ද වේ.)\n1.  [A] = 0.10, [B] = 0.10, ශීඝ්‍රතාව = $2.0 × 10^{-3}$\n2.  [A] = 0.20, [B] = 0.10, ශීඝ්‍රතාව = $4.0 × 10^{-3}$\n3.  [A] = 0.10, [B] = 0.20, ශීඝ්‍රතාව = $8.0 × 10^{-3}$', 'The initial rate of the reaction $\\ce{A + B} → \\ce{C}$ was measured at a constant temperature. The results are given below. (Concentrations in mol $\\ce{dm^{-3}}$, rates in mol $\\ce{dm^{-3} s^{-1}}$.)\n1.  [A] = 0.10, [B] = 0.10, rate = $2.0 × 10^{-3}$\n2.  [A] = 0.20, [B] = 0.10, rate = $4.0 × 10^{-3}$\n3.  [A] = 0.10, [B] = 0.20, rate = $8.0 × 10^{-3}$'), '100', [
    point(t('A සහ B අනුබද්ධයෙන් පෙළ m සහ n ලෙස ගෙන ශීඝ්‍රතා නියමය ලියන්න.', 'Write the rate law, taking m and n as the orders with respect to A and B.'), t('ශීඝ්‍රතාව', 'rate') + ' = $k[A]^{m}[B]^{n}$', '12', { lines: 1 }),
    group(t('ප්‍රතිඵල භාවිතයෙන්', 'Use the results to find'), [
      point(t('m හි අගය සොයන්න.', 'the value of m.'), t('1 සහ 2: $2^{m} = 2$, m = 1', 'From 1 and 2: $2^{m} = 2$, m = 1'), '14', { lines: 2 }),
      point(t('n හි අගය සොයන්න.', 'the value of n.'), t('1 සහ 3: $2^{n} = 4$, n = 2', 'From 1 and 3: $2^{n} = 4$, n = 2'), '14', { lines: 2 })]),
    point(t('ශීඝ්‍රතා නියතය k හි අගය ඒකක සමඟ සොයන්න.', 'Find the value of the rate constant k with its units.'), '$k = \\frac{2.0 × 10^{-3}}{0.10 × 0.10^{2}} = 2.0$ $\\ce{dm^6 mol^{-2} s^{-1}}$', '20', { lines: 3 }),
    point(t('[A] = [B] = 0.30 mol $\\ce{dm^{-3}}$ වන විට ආරම්භක ශීඝ්‍රතාව සොයන්න.', 'Find the initial rate when [A] = [B] = 0.30 mol $\\ce{dm^{-3}}$.'), '$2.0 × 0.30 × 0.30^{2} = 5.4 × 10^{-2}$ mol $\\ce{dm^{-3} s^{-1}}$', '16', { lines: 2 }),
    point(t('මෙම ප්‍රතික්‍රියාව තාපදායක වේ. උත්ප්‍රේරකයක් සහිත ව සහ රහිත ව ශක්ති සටහන එකම අක්ෂ මත අඳින්න.', 'The reaction is exothermic. On the same axes sketch the energy profile with and without a catalyst.'), t('ඵලවල ශක්තිය ප්‍රතික්‍රියකවලට වඩා අඩු ය. උත්ප්‍රේරකය සහිත වක්‍රයේ උච්චය පහළින් ඇත.', 'The products lie below the reactants. The curve with a catalyst has a lower peak.'), '24', { lines: 8, fill: 'axes' })]),
  ask(t('රූපයේ දැක්වෙන ප්‍රතික්‍රියා පද්ධතිය සලකන්න. A, B, C සහ D කාබනික සංයෝග වේ.', 'Consider the reaction scheme in the figure. A, B, C and D are organic compounds.'), '100', [
    group(t('පහත සංයෝගවල ව්‍යුහ අඳින්න.', 'Draw the structures of'), [
      point('A', '$\\ce{CH_2=CH_2}$', '10', { lines: 1 }),
      point('B', '$\\ce{BrCH_2CH_2Br}$', '10', { lines: 1 }),
      point('C', '$\\ce{CH_3COOH}$', '10', { lines: 1 }),
      point('D', '$\\ce{CH_3COOCH_2CH_3}$', '10', { lines: 1 })]),
    group(t('පහත ප්‍රතික්‍රියාවල වර්ගය ලියන්න.', 'Write the type of each reaction.'), [
      point(t('එතනෝල් → A', 'Ethanol → A'), t('ඉවත් වීමේ', 'Elimination'), '10', { lines: 1 }),
      point('A → B', t('ඉලෙක්ට්‍රොෆිලික ආකලන', 'Electrophilic addition'), '10', { lines: 1 })]),
    point(t('C සහ $\\ce{NaHCO_3}$ අතර ප්‍රතික්‍රියාවේ තුලිත සමීකරණය ලියන්න.', 'Write the balanced equation for the reaction of C with $\\ce{NaHCO_3}$.'), '$\\ce{CH_3COOH + NaHCO_3} → \\ce{CH_3COONa + CO_2 + H_2O}$', '14', { lines: 2 }),
    point(t('එතනෝල් සහ ෆීනෝල් වෙන් කර හඳුනා ගැනීමට රසායනික පරීක්ෂාවක් සහ නිරීක්ෂණය ලියන්න.', 'Give a chemical test, with the observation, to tell ethanol from phenol.'), t('බ්‍රෝමීන් දියර එක් කරන්න. ෆීනෝල් සුදු අවක්ෂේපයක් දෙයි, එතනෝල් නොදෙයි.', 'Add bromine water. Phenol gives a white precipitate, ethanol does not.'), '14', { lines: 2 }),
    point(t('D හි IUPAC නාමය ලියන්න.', 'Write the IUPAC name of D.'), 'ethyl ethanoate', '12', { lines: 1 })], figure('scheme', 52)),
]

// Part B: physical chemistry.
export const chemB = (t) => [
  ask(t('පරිමාව 5.00 $\\ce{dm^3}$ වන දෘඪ බඳුනක් තුළට 300 K දී $\\ce{N_2O_4(g)}$ මවුල 0.50 ක් ඇතුළු කරන ලදී. $\\ce{N_2O_4(g)} ⇌ \\ce{2NO_2(g)}$ සමතුලිතතාවට එළඹුණු විට $\\ce{NO_2}$ මවුල 0.20 ක් තිබුණි.', '0.50 mol of $\\ce{N_2O_4(g)}$ was put into a rigid 5.00 $\\ce{dm^3}$ vessel at 300 K. When the equilibrium $\\ce{N_2O_4(g)} ⇌ \\ce{2NO_2(g)}$ was reached there was 0.20 mol of $\\ce{NO_2}$.'), '150', [
    point(t('$K_{c}$ සඳහා ප්‍රකාශනයක් ලියන්න.', 'Write an expression for $K_{c}$.'), '$K_{c} = \\frac{\\ce{[NO_2]^2}}{\\ce{[N_2O_4]}}$', '20'),
    group(t('සමතුලිත අවස්ථාවේ දී', 'At equilibrium find'), [
      point(t('$\\ce{N_2O_4}$ මවුල ගණන සොයන්න.', 'the amount of $\\ce{N_2O_4}$.'), '0.50 − 0.10 = 0.40 mol', '20'),
      point(t('$K_{c}$ හි අගය සොයන්න.', 'the value of $K_{c}$.'), '$\\frac{0.040^{2}}{0.080} = 0.020$ mol $\\ce{dm^{-3}}$', '30')]),
    point(t('300 K දී $K_{p}$ හි අගය ගණනය කරන්න.', 'Calculate $K_{p}$ at 300 K.'), '$K_{p} = K_{c} RT = 20 × 8.314 × 300 = 4.99 × 10^{4}$ Pa', '30'),
    point(t('නියත උෂ්ණත්වයේ දී බඳුනේ පරිමාව අඩකින් අඩු කළ විට සමතුලිතතාව වෙනස් වන දිශාව හේතු සහිත ව දක්වන්න.', 'The volume is halved at constant temperature. In which direction does the equilibrium shift? Give the reason.'), t('වමට. පීඩනය වැඩි වන විට වායු මවුල අඩු දිශාවට නැඹුරු වේ.', 'To the left. A higher pressure favours the side with fewer moles of gas.'), '25'),
    point(t('ඉදිරි ප්‍රතික්‍රියාව තාපාවශෝෂක වේ. උෂ්ණත්වය වැඩි කළ විට මිශ්‍රණයේ දුඹුරු පැහැයට සිදුවන දේ පැහැදිලි කරන්න.', 'The forward reaction is endothermic. Explain what happens to the brown colour of the mixture when the temperature is raised.'), t('පැහැය තද වේ. සමතුලිතතාව දකුණට නැඹුරු වී $\\ce{NO_2}$ ප්‍රමාණය වැඩි වේ.', 'It becomes deeper. The equilibrium shifts to the right and gives more $\\ce{NO_2}$.'), '25')]),
  ask(t('25 °C දී $\\ce{CH_3COOH}$ හි $K_{a} = 1.8 × 10^{-5}$ mol $\\ce{dm^{-3}}$ වේ.', 'At 25 °C, $K_{a}$ of $\\ce{CH_3COOH}$ is $1.8 × 10^{-5}$ mol $\\ce{dm^{-3}}$.'), '150', [
    point(t('$K_{a}$ සඳහා ප්‍රකාශනයක් ලියන්න.', 'Write an expression for $K_{a}$.'), '$K_{a} = \\frac{\\ce{[H^{+}][CH_3COO^{-}]}}{\\ce{[CH_3COOH]}}$', '20'),
    point(t('0.10 mol $\\ce{dm^{-3}}$ $\\ce{CH_3COOH}$ ද්‍රාවණයක pH අගය ගණනය කරන්න.', 'Calculate the pH of a 0.10 mol $\\ce{dm^{-3}}$ solution of $\\ce{CH_3COOH}$.'), '$\\ce{[H^{+}]} = \\sqrt{1.8 × 10^{-5} × 0.10} = 1.34 × 10^{-3}$, pH = 2.87', '40'),
    group(t('මෙම අම්ලයෙන් 25.00 $\\ce{cm^3}$ ක් 0.10 mol $\\ce{dm^{-3}}$ $\\ce{NaOH}$ සමඟ අනුමාපනය කරනු ලැබේ.', '25.00 $\\ce{cm^3}$ of this acid is titrated with 0.10 mol $\\ce{dm^{-3}}$ $\\ce{NaOH}$.'), [
      point(t('සමකතා ලක්ෂ්‍යයේ දී වැය වන $\\ce{NaOH}$ පරිමාව කීය ද?', 'What volume of $\\ce{NaOH}$ is needed to reach the equivalence point?'), '25.00 $\\ce{cm^3}$', '15'),
      point(t('$\\ce{NaOH}$ 12.50 $\\ce{cm^3}$ ක් එක් කළ විට pH අගය සොයන්න.', 'Find the pH when 12.50 $\\ce{cm^3}$ of $\\ce{NaOH}$ has been added.'), t('$\\ce{[CH_3COOH] = [CH_3COO^{-}]}$ බැවින් pH = $\\ce{p}K_{a}$ = 4.74', '$\\ce{[CH_3COOH] = [CH_3COO^{-}]}$, so pH = $\\ce{p}K_{a}$ = 4.74'), '30'),
      point(t('සමකතා ලක්ෂ්‍යයේ pH අගය 7 ට වඩා වැඩි ද අඩු ද? හේතුව දෙන්න.', 'Is the pH at the equivalence point above or below 7? Give the reason.'), t('වැඩි ය. $\\ce{CH_3COO^{-}}$ ජල විච්ඡේදනය වී $\\ce{OH^{-}}$ සාදයි.', 'Above. $\\ce{CH_3COO^{-}}$ is hydrolysed and gives $\\ce{OH^{-}}$.'), '25')]),
    point(t('මෙම අනුමාපනයට සුදුසු දර්ශකයක් හේතු සහිත ව නම් කරන්න.', 'Name a suitable indicator for this titration and give the reason.'), t('ෆීනොල්ප්තලීන්. එහි වර්ණ විපර්යාස පරාසය සමකතා ලක්ෂ්‍යයේ pH අගය ඇතුළත් කරයි.', 'Phenolphthalein. Its colour change range includes the pH at the equivalence point.'), '20')]),
  ask(t('රූපයේ දැක්වෙන විද්‍යුත් රසායනික කෝෂය 25 °C දී සහ සම්මත තත්ත්ව යටතේ ක්‍රියා කරයි.\n$\\ce{E°(Zn^{2+}/Zn)}$ = −0.76 V, $\\ce{E°(Cu^{2+}/Cu)}$ = +0.34 V, F = 96500 C $\\ce{mol^{-1}}$, Zn = 65', 'The electrochemical cell in the figure works at 25 °C under standard conditions.\n$\\ce{E°(Zn^{2+}/Zn)}$ = −0.76 V, $\\ce{E°(Cu^{2+}/Cu)}$ = +0.34 V, F = 96500 C $\\ce{mol^{-1}}$, Zn = 65'), '150', [
    group(t('අර්ධ ප්‍රතික්‍රියාව ලියන්න.', 'Write the half reaction at'), [
      point(t('ඇනෝඩයේ', 'the anode.'), '$\\ce{Zn(s)} → \\ce{Zn^{2+}(aq) + 2e^{-}}$', '15'),
      point(t('කැතෝඩයේ', 'the cathode.'), '$\\ce{Cu^{2+}(aq) + 2e^{-}} → \\ce{Cu(s)}$', '15')]),
    point(t('කෝෂයේ සම්මත අංකනය ලියන්න.', 'Write the cell in the standard notation.'), '$\\ce{Zn(s) | Zn^{2+}(aq) || Cu^{2+}(aq) | Cu(s)}$', '30'),
    point(t('කෝෂයේ සම්මත වි.ගා.බ. ගණනය කරන්න.', 'Calculate the standard e.m.f. of the cell.'), '0.34 − (−0.76) = 1.10 V', '25'),
    group(t('කෝෂයෙන් තත්පර 3860 ක් තුළ 0.50 A ධාරාවක් ලබා ගනී.', 'A current of 0.50 A is drawn from the cell for 3860 seconds. Find'), [
      point(t('ගමන් කළ ආරෝපණය සොයන්න.', 'the charge that flows.'), '0.50 × 3860 = 1930 C', '15'),
      point(t('Zn ඉලෙක්ට්‍රෝඩයේ ස්කන්ධය අඩු වන ප්‍රමාණය සොයන්න.', 'the loss in mass of the Zn electrode.'), '$\\frac{1930}{2 × 96500} × 65 = 0.65$ g', '25')]),
    point(t('ලවණ සේතුවේ කාර්ය දෙකක් ලියන්න.', 'Give two functions of the salt bridge.'), t('පරිපථය සම්පූර්ණ කිරීම. ද්‍රාවණ දෙකේ විද්‍යුත් උදාසීනතාව පවත්වා ගැනීම.', 'It completes the circuit. It keeps both solutions electrically neutral.'), '25')], figure('cell', 34)),
]

// Part C: organic, inorganic, industry and environment.
export const chemC = (t) => [
  ask(t('කාබනික සංයෝගවල ප්‍රතික්‍රියා පිළිබඳ පහත ප්‍රශ්නවලට පිළිතුරු සපයන්න.', 'Answer these questions on the reactions of organic compounds.'), '150', [
    point(t('$\\ce{CH_3CH_2CH_2OH}$, පියවර දෙකකින් $\\ce{CH_3CH(OH)CH_3}$ බවට පත් කරන ආකාරය ප්‍රතිකාරක සහ තත්ත්ව සමඟ දක්වන්න.', 'Show, with reagents and conditions, how $\\ce{CH_3CH_2CH_2OH}$ is converted to $\\ce{CH_3CH(OH)CH_3}$ in two steps.'), t('සාන්ද්‍ර $\\ce{H_2SO_4}$ / රත් කිරීම මගින් $\\ce{CH_3CH=CH_2}$; ඉන්පසු තනුක $\\ce{H_2SO_4}$', 'Conc. $\\ce{H_2SO_4}$ / heat gives $\\ce{CH_3CH=CH_2}$; then dilute $\\ce{H_2SO_4}$'), '40'),
    group(t('$\\ce{CH_3CH=CH_2}$ සමඟ $\\ce{HBr}$ ප්‍රතික්‍රියා කරයි.', '$\\ce{CH_3CH=CH_2}$ reacts with $\\ce{HBr}$.'), [
      point(t('ප්‍රධාන ඵලයේ ව්‍යුහය ලියන්න.', 'Write the structure of the major product.'), '$\\ce{CH_3CHBrCH_3}$', '20'),
      point(t('ප්‍රතික්‍රියාවේ යාන්ත්‍රණය ලියන්න.', 'Write the mechanism of the reaction.'), t('$\\ce{H^{+}}$ ආකලනයෙන් $\\ce{CH_3CH^{+}CH_3}$ සෑදේ. ඉන්පසු $\\ce{Br^{-}}$ එයට පහර දෙයි.', '$\\ce{H^{+}}$ adds to give $\\ce{CH_3CH^{+}CH_3}$, which is then attacked by $\\ce{Br^{-}}$.'), '40'),
      point(t('එය ප්‍රධාන ඵලය වන්නේ ඇයි?', 'Why is it the major product?'), t('ද්විතීයික කාබොකැටායනය ප්‍රාථමික කාබොකැටායනයට වඩා ස්ථායී ය.', 'The secondary carbocation is more stable than the primary one.'), '25')]),
    point(t('පහත පරිවර්තනයට අවශ්‍ය ප්‍රතිකාරක සහ ක්‍රියා කරන ඉලෙක්ට්‍රොෆිලය ලියන්න.\n$\\benzene{}{}$  →  $\\benzene{}{NO_2}$', 'Give the reagents and the electrophile for this conversion.\n$\\benzene{}{}$  →  $\\benzene{}{NO_2}$'), t('සාන්ද්‍ර $\\ce{HNO_3}$ සහ සාන්ද්‍ර $\\ce{H_2SO_4}$; $\\ce{NO_2^{+}}$', 'Conc. $\\ce{HNO_3}$ and conc. $\\ce{H_2SO_4}$; $\\ce{NO_2^{+}}$'), '25')]),
  ask(t('යකඩ අඩංගු ඛනිජ සාම්පලයකින් 1.40 g ක් අම්ලයේ දිය කර, සියලුම යකඩ $\\ce{Fe^{2+}}$ බවට පත් කර 250.0 $\\ce{cm^3}$ දක්වා තනුක කරන ලදී. මෙයින් 25.00 $\\ce{cm^3}$ ක් සඳහා ආම්ලික මාධ්‍යයේ දී 0.0100 mol $\\ce{dm^{-3}}$ $\\ce{KMnO_4}$ 20.00 $\\ce{cm^3}$ ක් වැය විය. (Fe = 56)', '1.40 g of a mineral that contains iron was dissolved in acid, all the iron was converted to $\\ce{Fe^{2+}}$ and the solution was made up to 250.0 $\\ce{cm^3}$. In acid medium 25.00 $\\ce{cm^3}$ of it needed 20.00 $\\ce{cm^3}$ of 0.0100 mol $\\ce{dm^{-3}}$ $\\ce{KMnO_4}$. (Fe = 56)'), '150', [
    point(t('අනුමාපනයේ දී සිදුවන ප්‍රතික්‍රියාවේ තුලිත අයනික සමීකරණය ලියන්න.', 'Write the balanced ionic equation for the titration.'), '$\\ce{MnO_4^{-} + 8H^{+} + 5Fe^{2+}} → \\ce{Mn^{2+} + 5Fe^{3+} + 4H_2O}$', '30'),
    group(t('පහත දෑ ගණනය කරන්න.', 'Calculate'), [
      point(t('වැය වූ $\\ce{MnO_4^{-}}$ මවුල ගණන', 'the amount of $\\ce{MnO_4^{-}}$ used.'), '$0.0100 × 20.00 × 10^{-3} = 2.00 × 10^{-4}$ mol', '20'),
      point(t('ද්‍රාවණ 250.0 $\\ce{cm^3}$ හි $\\ce{Fe^{2+}}$ මවුල ගණන', 'the amount of $\\ce{Fe^{2+}}$ in 250.0 $\\ce{cm^3}$.'), '$5 × 2.00 × 10^{-4} × 10 = 1.00 × 10^{-2}$ mol', '30'),
      point(t('ඛනිජයේ යකඩ ස්කන්ධ ප්‍රතිශතය', 'the percentage by mass of iron in the mineral.'), '$\\frac{0.0100 × 56}{1.40} × 100 = 40$ %', '30')]),
    point(t('අන්ත ලක්ෂ්‍යය හඳුනා ගන්නේ කෙසේ ද?', 'How is the end point recognised?'), t('ස්ථිර ලා රෝස පැහැයක් ඇති වීමෙන්. වෙනත් දර්ශකයක් අවශ්‍ය නොවේ.', 'A permanent pale pink colour appears. No other indicator is needed.'), '20'),
    point(t('මාධ්‍යය ආම්ලික කිරීමට $\\ce{HCl}$ භාවිත නොකරන්නේ ඇයි?', 'Why is $\\ce{HCl}$ not used to make the medium acidic?'), t('$\\ce{MnO_4^{-}}$ මගින් $\\ce{Cl^{-}}$ ද ඔක්සිකරණය වන නිසා.', 'Because $\\ce{MnO_4^{-}}$ also oxidises $\\ce{Cl^{-}}$.'), '20')]),
  ask(t('කර්මාන්ත සහ පරිසරය පිළිබඳ පහත ප්‍රශ්නවලට පිළිතුරු සපයන්න.', 'Answer these questions on industry and the environment.'), '150', [
    group(t('ස්පර්ශ ක්‍රමය මගින් සල්ෆියුරික් අම්ලය නිෂ්පාදනය සලකන්න.', 'Consider the manufacture of sulphuric acid by the contact process.'), [
      point(t('සල්ෆර්වලින් ආරම්භ කර සියලු තුලිත සමීකරණ ලියන්න.', 'Starting from sulphur, write all the balanced equations.'), '$\\ce{S + O_2} → \\ce{SO_2}$, $\\ce{2SO_2 + O_2} ⇌ \\ce{2SO_3}$, $\\ce{SO_3 + H_2SO_4} → \\ce{H_2S_2O_7}$, $\\ce{H_2S_2O_7 + H_2O} → \\ce{2H_2SO_4}$', '30'),
      point(t('භාවිත කරන උත්ප්‍රේරකය සහ උෂ්ණත්වය ලියන්න.', 'Give the catalyst and the temperature used.'), t('$\\ce{V_2O_5}$, 450 °C පමණ', '$\\ce{V_2O_5}$, about 450 °C'), '20'),
      point(t('$\\ce{SO_3}$ කෙළින් ම ජලයේ දිය නොකරන්නේ ඇයි?', 'Why is $\\ce{SO_3}$ not dissolved directly in water?'), t('ප්‍රතික්‍රියාව ඉතා තාපදායක බැවින් අම්ල මීදුමක් සෑදෙන නිසා.', 'The reaction is very exothermic and gives a mist of acid.'), '25')]),
    group(t('අම්ල වැසි', 'Acid rain'), [
      point(t('අම්ල වැසිවලට හේතු වන වායු දෙකක් ලියන්න.', 'Name two gases that cause acid rain.'), '$\\ce{SO_2}$, $\\ce{NO_2}$', '15'),
      point(t('අම්ල වැසිවල අහිතකර බලපෑම් දෙකක් ලියන්න.', 'Give two harmful effects of acid rain.'), t('හුණුගල් ගොඩනැගිලි ඛාදනය වීම. ජලාශවල pH අගය අඩු වී ජලජ ජීවීන්ට හානි වීම.', 'It corrodes limestone buildings. It lowers the pH of lakes and harms aquatic life.'), '20')]),
    point(t('CFC මගින් ඕසෝන් ස්තරය ක්ෂය වන ආකාරය සමීකරණ සමඟ පැහැදිලි කරන්න.', 'Explain with equations how CFCs deplete the ozone layer.'), t('UV කිරණ මගින් CFC වලින් Cl මුක්ත ඛණ්ඩක නිදහස් වේ. $\\ce{Cl + O_3} → \\ce{ClO + O_2}$, $\\ce{ClO + O} → \\ce{Cl + O_2}$. Cl නැවත නැවත ක්‍රියා කරයි.', 'UV light frees Cl radicals from CFCs. $\\ce{Cl + O_3} → \\ce{ClO + O_2}$, $\\ce{ClO + O} → \\ce{Cl + O_2}$. The Cl acts again and again.'), '40')]),
]
