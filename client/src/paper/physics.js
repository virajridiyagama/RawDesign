import { uid } from '../../../shared/paper.js'
import { FIGURES } from './figures.js'

// Our own sample questions for the A/L Physics layouts, with their answers. To be typed over.
const point = (text, ans, marks, more) => ({ id: uid(), text, ans, marks, lines: 0, subs: [], ...more })
const ask = (text, marks, parts, more) => ({ id: uid(), text, marks, parts, ...more })
const figure = (asset, w = 38) => ({ image: { asset, w } })
export const figuresOf = (sections) => Object.fromEntries(sections.flatMap((s) => s.questions).filter((q) => q.image).map((q) => [q.image.asset, { ...FIGURES[q.image.asset] }]))

// Part A: answered on the paper itself. The lines are the room a student gets.
export const structured = (t) => [
  ask(t('උත්තල කාචයක නාභීය දුර සෙවීම සඳහා රූපයේ දැක්වෙන ඇටවුම භාවිත කරයි. O ප්‍රදීප්ත වස්තුව ද, L කාචය ද, S තිරය ද වේ.', 'The arrangement in the figure is used to find the focal length of a convex lens. O is an illuminated object, L is the lens and S is a screen.'), '20', [
    point(t('තිරය මත ලැබෙන ප්‍රතිබිම්බය තාත්වික ද අතාත්වික ද? හේතුව දෙන්න.', 'Is the image on the screen real or virtual? Give the reason.'), t('තාත්විකයි. තිරයක් මතට ගත හැකි නිසා.', 'Real, because it can be caught on a screen.'), '4', { lines: 2 }),
    point(t('u සහ v මැනීමේ දී', 'When u and v are measured,'), '', '', { subs: [
      point(t('භාවිත කරන මිනුම් උපකරණය කුමක් ද?', 'which measuring instrument is used?'), t('මීටර කෝදුව', 'Metre rule'), '2', { lines: 1 }),
      point(t('තියුණු ම ප්‍රතිබිම්බය ලැබෙන S හි පිහිටීම සොයා ගන්නේ කෙසේ ද?', 'how is the position of S that gives the sharpest image found?'), t('ප්‍රතිබිම්බය තියුණු වන තුරු S ඉදිරියට සහ පසුපසට ගෙන යාමෙන්.', 'By moving S forwards and backwards until the image is sharp.'), '4', { lines: 2 })] }),
    point(t('u = 30 cm වන විට v = 15 cm නම් කාචයේ නාභීය දුර ගණනය කරන්න.', 'When u = 30 cm, v = 15 cm. Calculate the focal length of the lens.'), '$\\frac{1}{f} = \\frac{1}{30} + \\frac{1}{15} = \\frac{1}{10}$, f = 10 cm', '4', { lines: 3 }),
    point(t('$\\frac{1}{u}$ ට එදිරි ව $\\frac{1}{v}$ ප්‍රස්තාරයේ දළ සටහනක් පහත අක්ෂ මත අඳින්න.', 'Sketch the graph of $\\frac{1}{v}$ against $\\frac{1}{u}$ on the axes below.'), t('අක්ෂ දෙකම කපන, සෘණ අනුක්‍රමණයක් සහිත සරල රේඛාවක්.', 'A straight line with a negative gradient that cuts both axes.'), '6', { lines: 8, fill: 'axes' })], figure('lens', 44)),
  ask(t('කෝෂ දෙකක වි.ගා.බ. සංසන්දනය කිරීම සඳහා රූපයේ දැක්වෙන විභවමාන පරිපථය භාවිත කරයි. AB ඒකාකාර ප්‍රතිරෝධ කම්බියකි.', 'The potentiometer circuit in the figure is used to compare the e.m.f. of two cells. AB is a uniform resistance wire.'), '20', [
    point(t('G මගින් දැක්වෙන උපකරණය නම් කරන්න.', 'Name the instrument shown by G.'), t('ගැල්වනෝමීටරය', 'Galvanometer'), '2', { lines: 1 }),
    point(t('සංතුලන අවස්ථාව හඳුනා ගන්නේ කෙසේ ද?', 'How is the balance point recognised?'), t('J කම්බිය ස්පර්ශ කළ විට G හි උත්ක්‍රමයක් නොපෙන්වයි.', 'G shows no deflection when J touches the wire.'), '4', { lines: 2 }),
    point(t('$E_{1}$ සහ $E_{2}$ කෝෂ සඳහා සංතුලන දිග පිළිවෙළින් $l_{1}$ සහ $l_{2}$ වේ.', 'The balance lengths for the cells $E_{1}$ and $E_{2}$ are $l_{1}$ and $l_{2}$.'), '', '', { subs: [
      point(t('$\\frac{E_{1}}{E_{2}}$ සඳහා ප්‍රකාශනයක් ලියන්න.', 'Write an expression for $\\frac{E_{1}}{E_{2}}$.'), '$\\frac{E_{1}}{E_{2}} = \\frac{l_{1}}{l_{2}}$', '4', { lines: 2 }),
      point(t('$l_{1}$ = 45.0 cm සහ $l_{2}$ = 30.0 cm නම් එහි අගය කීය ද?', 'What is its value if $l_{1}$ = 45.0 cm and $l_{2}$ = 30.0 cm?'), '1.5', '4', { lines: 2 })] }),
    point(t('කෝෂයක වි.ගා.බ. මැනීමට වෝල්ට්මීටරයකට වඩා විභවමානයක් සුදුසු වන්නේ ඇයි?', 'Why is a potentiometer better than a voltmeter for measuring the e.m.f. of a cell?'), t('සංතුලනයේ දී කෝෂයෙන් ධාරාවක් ඇද නොගන්නා නිසා.', 'Because no current is drawn from the cell at balance.'), '6', { lines: 3 })], figure('wire', 44)),
]

// Part B: 5 to 8, then 9 and 10 with a choice of (A) or (B).
export const essay = (t) => [
  ask(t('රූපයේ දැක්වෙන පරිදි, සුමට ආනත තලයක් මත ඇති 4 kg ස්කන්ධයක් සහිත A කුට්ටිය, සුමට කප්පියක් හරහා යන සැහැල්ලු අවිතන්‍ය තන්තුවකින් 6 kg ස්කන්ධයක් සහිත B කුට්ටියට සම්බන්ධ කර ඇත. පද්ධතිය නිශ්චලතාවයෙන් මුදා හරිනු ලැබේ.', 'As shown in the figure, block A of mass 4 kg on a smooth inclined plane is joined to block B of mass 6 kg by a light inextensible string that passes over a smooth pulley. The system is released from rest.'), '30', [
    point(t('A සහ B මත ක්‍රියා කරන බල වෙන වෙන ම රූප සටහන්වල ලකුණු කරන්න.', 'Mark the forces acting on A and on B in separate diagrams.'), t('A: බර, අභිලම්බ ප්‍රතික්‍රියාව, ආතතිය. B: බර, ආතතිය.', 'A: weight, normal reaction, tension. B: weight, tension.'), '6'),
    point(t('පද්ධතියේ චලිතය සලකා,', 'Consider the motion of the system.'), '', '', { subs: [
      point(t('කුට්ටිවල ත්වරණය සොයන්න.', 'Find the acceleration of the blocks.'), '$a = \\frac{60 - 20}{10} = 4 m s^{-2}$', '6'),
      point(t('තන්තුවේ ආතතිය සොයන්න.', 'Find the tension in the string.'), '$T = 6(10 - 4) = 36 N$', '6'),
      point(t('2 m ක් ගමන් කළ පසු කුට්ටිවල වේගය සොයන්න.', 'Find the speed of the blocks after they have moved 2 m.'), '$v^{2} = 2 × 4 × 2$, $v = 4 m s^{-1}$', '6')] }),
    point(t('එම මොහොතේ දී තන්තුව කැඩේ. A කුට්ටිය තලය දිගේ තව කොපමණ දුරක් ඉහළට ගමන් කරයි ද?', 'The string breaks at that moment. How much further does A move up the plane?'), '$s = \\frac{16}{2 × 5} = 1.6 m$', '6')], figure('incline', 36)),
  ask(t('දෙකෙළවර සවි කළ 0.8 m දිග ඇදි තන්තුවක ආතතිය 80 N වේ. තන්තුවේ ඒකක දිගක ස්කන්ධය $2.0 × 10^{-3} kg m^{-1}$ වේ.', 'A string of length 0.8 m is stretched between two fixed ends with a tension of 80 N. Its mass per unit length is $2.0 × 10^{-3} kg m^{-1}$.'), '30', [
    point(t('තන්තුව මූලික විධියෙන් කම්පනය වේ.', 'The string vibrates in its fundamental mode.'), '', '', { subs: [
      point(t('ස්ථාවර තරංගය ඇඳ නිෂ්පන්ද (N) සහ ප්‍රස්පන්ද (A) ලකුණු කරන්න.', 'Draw the stationary wave and mark the nodes (N) and antinodes (A).'), t('දෙකෙළවර N, මැද A.', 'N at both ends, A in the middle.'), '6'),
      point(t('තරංග ආයාමය සොයන්න.', 'Find the wavelength.'), '$λ = 2 × 0.8 = 1.6 m$', '4')] }),
    point(t('තන්තුව දිගේ තීර්යක් තරංගවල වේගය සහ මූලික සංඛ්‍යාතය සොයන්න.', 'Find the speed of transverse waves along the string and the fundamental frequency.'), '$v = \\sqrt{\\frac{80}{2.0 × 10^{-3}}} = 200 m s^{-1}$, $f = \\frac{200}{1.6} = 125 Hz$', '10'),
    point(t('සංඛ්‍යාතය 129 Hz වන සරසුලක් තන්තුව සමඟ එක විට නාද කරනු ලැබේ.', 'A tuning fork of frequency 129 Hz is sounded together with the string.'), '', '', { subs: [
      point(t('තත්පරයකට ඇසෙන නුගැසුම් ගණන කීය ද?', 'How many beats are heard per second?'), '4', '4'),
      point(t('නුගැසුම් නැති කිරීමට ආතතිය වැඩි කළ යුතු ද අඩු කළ යුතු ද? හේතුව දෙන්න.', 'To remove the beats, should the tension be increased or decreased? Give the reason.'), t('වැඩි කළ යුතුයි. ආතතිය වැඩි වන විට තන්තුවේ සංඛ්‍යාතය වැඩි වේ.', 'Increased. The frequency of the string rises with the tension.'), '6')] })]),
  ask(t('හරස්කඩ වර්ගඵලය $20 cm^{2}$ වන තිරස් නළයක් තුළින් ජලය අනාකූල ව සහ අනවරත ව ගලා යයි. නළය එක් තැනක දී $5 cm^{2}$ දක්වා පටු වේ. පළල් කොටසේ ජලයේ වේගය $1 m s^{-1}$ වේ. (ජලයේ ඝනත්වය = $1000 kg m^{-3}$)', 'Water flows steadily, without turbulence, through a horizontal pipe of cross-sectional area $20 cm^{2}$. At one place the pipe narrows to $5 cm^{2}$. The speed of water in the wide part is $1 m s^{-1}$. (Density of water = $1000 kg m^{-3}$)'), '30', [
    point(t('බ’නූලි සමීකරණය ලියා එය වලංගු වීමට අවශ්‍ය කොන්දේසි දෙකක් දෙන්න.', "Write Bernoulli's equation and give two conditions for it to hold."), t('$P + \\frac{1}{2} ρ v^{2} + ρ g h$ = නියතයකි. තරලය අසම්පීඩ්‍ය සහ දුස්ස්‍රාවී නොවන එකක් වීම.', '$P + \\frac{1}{2} ρ v^{2} + ρ g h$ = constant. The fluid is incompressible and not viscous.'), '8'),
    point(t('නළය තුළින් ජලය ගලා යන පරිමා සීඝ්‍රතාව සොයන්න.', 'Find the volume of water that flows through the pipe per second.'), '$20 × 10^{-4} × 1 = 2 × 10^{-3} m^{3} s^{-1}$', '6'),
    point(t('පටු කොටසේ දී', 'In the narrow part,'), '', '', { subs: [
      point(t('ජලයේ වේගය සොයන්න.', 'find the speed of the water.'), '$v = \\frac{20 × 1}{5} = 4 m s^{-1}$', '6'),
      point(t('පළල් කොටසට සාපේක්ෂ ව පීඩනය කොපමණ අඩු ද?', 'how much lower is the pressure than in the wide part?'), '$\\frac{1}{2} × 1000 × (16 - 1) = 7.5 × 10^{3} Pa$', '10')] })]),
  ask(t('ධාරිතා 4 μF සහ 12 μF වන ධාරිත්‍රක දෙකක් ශ්‍රේණිගත ව 12 V බැටරියකට සම්බන්ධ කර ඇත.', 'Two capacitors of 4 μF and 12 μF are connected in series to a 12 V battery.'), '30', [
    point(t('ධාරිත්‍රකයක ධාරිතාව අර්ථ දක්වන්න.', 'Define the capacitance of a capacitor.'), t('ඒකක විභව අන්තරයකට ගබඩා වන ආරෝපණය.', 'The charge stored per unit potential difference.'), '5'),
    point(t('පද්ධතියේ සමක ධාරිතාව සොයන්න.', 'Find the equivalent capacitance.'), '$\\frac{4 × 12}{4 + 12} = 3$ μF', '5'),
    point(t('එක් එක් ධාරිත්‍රකයේ', 'For each capacitor find'), '', '', { subs: [
      point(t('ආරෝපණය සොයන්න.', 'the charge.'), '$Q = 3 × 12 = 36$ μC', '5'),
      point(t('විභව අන්තරය සොයන්න.', 'the potential difference.'), '$\\frac{36}{4} = 9 V$, $\\frac{36}{12} = 3 V$', '8')] }),
    point(t('පද්ධතියේ ගබඩා වී ඇති මුළු ශක්තිය ගණනය කරන්න.', 'Calculate the total energy stored in the system.'), '$\\frac{1}{2} × 3 × 10^{-6} × 12^{2} = 2.16 × 10^{-4}$ J', '7')]),
  ask(t('රූපයේ දැක්වෙන පරිපථයේ E = 12 V, r = 1 Ω, $R_{1}$ = 3 Ω, $R_{2}$ = 12 Ω සහ $R_{3}$ = 6 Ω වේ. ඇමීටරයේ ප්‍රතිරෝධය නොසලකා හරින්න.', 'In the circuit shown E = 12 V, r = 1 Ω, $R_{1}$ = 3 Ω, $R_{2}$ = 12 Ω and $R_{3}$ = 6 Ω. Neglect the resistance of the ammeter.'), '30', [
    point(t('$R_{2}$ සහ $R_{3}$ හි සමක ප්‍රතිරෝධය සොයන්න.', 'Find the equivalent resistance of $R_{2}$ and $R_{3}$.'), '$\\frac{12 × 6}{12 + 6} = 4 Ω$', '6'),
    point(t('ඇමීටරයේ කියවීම කීය ද?', 'What is the reading of the ammeter?'), '$I = \\frac{12}{1 + 3 + 4} = 1.5 A$', '8'),
    point(t('කෝෂයේ අග්‍ර අතර විභව අන්තරය සොයන්න.', 'Find the potential difference across the terminals of the cell.'), '$12 - 1.5 × 1 = 10.5 V$', '8'),
    point(t('$R_{3}$ හි උත්සර්ජනය වන ක්ෂමතාව සොයන්න.', 'Find the power dissipated in $R_{3}$.'), '$I_{3} = 1 A$, $P = 1^{2} × 6 = 6 W$', '8')], figure('circuit', 38)),
  ask(t('මෝටර් රථයක අනතුරු ඇඟවීමේ නළාවක් නාද විය යුත්තේ එන්ජිම ක්‍රියා කරන විට (A = 1), දොරක් විවෘත ව තිබේ නම් (B = 1) හෝ ආසන පටිය පැළඳ නැත්නම් (C = 1) පමණි.', 'The warning buzzer of a car must sound only when the engine is running (A = 1) and a door is open (B = 1) or the seat belt is not fastened (C = 1).'), '30', [
    point(t('A, B, C ප්‍රදාන සහ F ප්‍රතිදානය සඳහා සත්‍යතා වගුව ලියන්න.', 'Write the truth table for the inputs A, B, C and the output F.'), t('F = 1 වන්නේ ABC = 101, 110, 111 අවස්ථාවල දී පමණි.', 'F = 1 only when ABC = 101, 110 and 111.'), '12'),
    point(t('F සඳහා බූලියානු ප්‍රකාශනයක් ලියන්න.', 'Write a Boolean expression for F.'), 'F = A.(B + C)', '8'),
    point(t('ද්වාර දෙකක් පමණක් භාවිත කර තාර්කික පරිපථය අඳින්න.', 'Draw the logic circuit with only two gates.'), t('B සහ C OR ද්වාරයකට. එහි ප්‍රතිදානය සහ A, AND ද්වාරයකට.', 'B and C to an OR gate. Its output and A to an AND gate.'), '10')], { or: true }),
  ask(t('උෂ්ණත්වය 40 °C වන ජලය 2 kg ක් තුළට උෂ්ණත්වය 0 °C වන අයිස් 0.5 kg ක් දමනු ලැබේ. පරිසරයට තාපය හානි නොවේ.\n(ජලයේ විශිෂ්ට තාප ධාරිතාව = $4200 J kg^{-1} K^{-1}$, අයිස්වල විලයනයේ විශිෂ්ට ගුප්ත තාපය = $3.36 × 10^{5}$ J $kg^{-1}$)', '0.5 kg of ice at 0 °C is put into 2 kg of water at 40 °C. No heat is lost to the surroundings.\n(Specific heat capacity of water = $4200 J kg^{-1} K^{-1}$, specific latent heat of fusion of ice = $3.36 × 10^{5}$ J $kg^{-1}$)'), '30', [
    point(t('විලයනයේ විශිෂ්ට ගුප්ත තාපය අර්ථ දක්වන්න.', 'Define the specific latent heat of fusion.'), t('උෂ්ණත්වය වෙනස් නොවී ඝන ද්‍රව්‍යයක ඒකක ස්කන්ධයක් ද්‍රව බවට පත් කිරීමට අවශ්‍ය තාපය.', 'The heat needed to change unit mass of a solid into liquid without a change of temperature.'), '6'),
    point(t('අයිස් සියල්ල දිය කිරීමට අවශ්‍ය තාපය සොයන්න.', 'Find the heat needed to melt all the ice.'), '$0.5 × 3.36 × 10^{5} = 1.68 × 10^{5}$ J', '8'),
    point(t('අවසානයේ අයිස් ඉතිරි වේ ද? ගණනය කිරීමකින් පෙන්වන්න.', 'Is any ice left at the end? Show this by a calculation.'), t('නැත. ජලය 0 °C දක්වා සිසිල් වීමේ දී $3.36 × 10^{5}$ J පිට වන අතර එය අවශ්‍ය තාපයට වඩා වැඩි ය.', 'No. The water would give out $3.36 × 10^{5}$ J in cooling to 0 °C, which is more than is needed.'), '8'),
    point(t('මිශ්‍රණයේ අවසාන උෂ්ණත්වය සොයන්න.', 'Find the final temperature of the mixture.'), '$\\frac{1.68 × 10^{5}}{2.5 × 4200} = 16$ °C', '8')]),
  ask(t('කාර්ය ශ්‍රිතය 2.1 eV වන ලෝහ පෘෂ්ඨයක් මතට සංඛ්‍යාතය $8.0 × 10^{14} Hz$ වන ආලෝකය පතනය වේ.\n(ප්ලාන්ක් නියතය = $6.6 × 10^{-34}$ J s, 1 eV = $1.6 × 10^{-19}$ J)', 'Light of frequency $8.0 × 10^{14} Hz$ falls on a metal surface whose work function is 2.1 eV.\n(Planck constant = $6.6 × 10^{-34}$ J s, 1 eV = $1.6 × 10^{-19}$ J)'), '30', [
    point(t('කාර්ය ශ්‍රිතය යනු කුමක් ද?', 'What is meant by the work function?'), t('ලෝහ පෘෂ්ඨයකින් ඉලෙක්ට්‍රෝනයක් ඉවත් කිරීමට අවශ්‍ය අවම ශක්තිය.', 'The least energy needed to remove an electron from the metal surface.'), '6'),
    point(t('පතනය වන ෆෝටෝනයක ශක්තිය eV වලින් සොයන්න.', 'Find the energy of a photon of this light in eV.'), '$\\frac{6.6 × 10^{-34} × 8.0 × 10^{14}}{1.6 × 10^{-19}} = 3.3 eV$', '8'),
    point(t('විමෝචනය වන ඉලෙක්ට්‍රෝනවල උපරිම චාලක ශක්තිය සහ නැවතුම් විභවය සොයන්න.', 'Find the maximum kinetic energy of the emitted electrons and the stopping potential.'), '3.3 - 2.1 = 1.2 eV, 1.2 V', '8'),
    point(t('ලෝහයේ දේහලීය සංඛ්‍යාතය සොයන්න.', 'Find the threshold frequency of the metal.'), '$\\frac{2.1 × 1.6 × 10^{-19}}{6.6 × 10^{-34}} = 5.1 × 10^{14} Hz$', '8')], { or: true }),
]
