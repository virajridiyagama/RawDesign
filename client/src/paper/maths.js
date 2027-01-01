import { ask, figure, group, point, solve } from './sample.js'

// Our own sample questions for the A/L Combined Mathematics layouts, with their answers. To be typed over.
// Paper I, part A: ten short questions of 25 marks, worked out on the paper itself.
export const pureA = (t) => [
  solve(t('ගණිත අභ්‍යුහන මූලධර්මය භාවිතයෙන්, සියලු $n ∈ ℤ^{+}$ සඳහා $1 + 3 + 5 + … + (2n-1) = n^{2}$ බව සාධනය කරන්න.', 'Use the principle of mathematical induction to prove that $1 + 3 + 5 + … + (2n-1) = n^{2}$ for all $n ∈ ℤ^{+}$.'), t('$n = 1$: $1 = 1^{2}$. $n = p$ සඳහා සත්‍ය යැයි ගනිමු. එවිට $p^{2} + (2p+1) = (p+1)^{2}$. එබැවින් සියලු $n ∈ ℤ^{+}$ සඳහා සත්‍ය වේ.', '$n = 1$: $1 = 1^{2}$. Assume it for $n = p$. Then $p^{2} + (2p+1) = (p+1)^{2}$. So it holds for all $n ∈ ℤ^{+}$.')),
  solve(t('$|2x-1| ≤ x+1$ අසමානතාව සපුරාලන $x$ හි සියලු තාත්ත්වික අගයන් සොයන්න.', 'Find all real values of $x$ that satisfy the inequality $|2x-1| ≤ x+1$.'), '$0 ≤ x ≤ 2$'),
  solve(t('$lim_{x→0} \\frac{1 - cos 4x}{x sin 2x} = 4$ බව පෙන්වන්න.', 'Show that $lim_{x→0} \\frac{1 - cos 4x}{x sin 2x} = 4$.'), '$\\frac{2 sin^{2} 2x}{x sin 2x} = 4 × \\frac{sin 2x}{2x} → 4$'),
  solve(t('$z = 1 + \\sqrt{3} i$ යැයි ගනිමු. $|z|$ සහ $Arg(z)$ සොයා, ද මුවාවර් ප්‍රමේයය භාවිතයෙන් $z^{6}$ හි අගය ලබා ගන්න.', "Let $z = 1 + \\sqrt{3} i$. Find $|z|$ and $Arg(z)$ and use De Moivre's theorem to find the value of $z^{6}$."), '$|z| = 2$, $Arg(z) = \\frac{π}{3}$, $z^{6} = 64(cos 2π + i sin 2π) = 64$'),
  solve(t('$a > 0$ යැයි ගනිමු. $(a+x)^{5}$ හි ප්‍රසාරණයේ $x^{3}$ හි සංගුණකය 40 නම් $a$ හි අගය සොයන්න.', 'Let $a > 0$. The coefficient of $x^{3}$ in the expansion of $(a+x)^{5}$ is 40. Find the value of $a$.'), '$10a^{2} = 40$, $a = 2$'),
  solve(t('රූපයේ අඳුරු කර ඇති, $y = x^{2}$ වක්‍රයෙන් සහ $y = 2x$ රේඛාවෙන් ආවෘත පෙදෙසේ වර්ගඵලය සොයන්න.', 'Find the area of the shaded region enclosed by the curve $y = x^{2}$ and the line $y = 2x$.'), '$∫_{0}^{2} (2x - x^{2}) dx = 4 - \\frac{8}{3} = \\frac{4}{3}$', { ...figure('area', 24) }),
  solve(t('වක්‍රයක් $x = t^{2}$, $y = 2t$ පරාමිතික සමීකරණ මගින් දෙනු ලැබේ. $t = 2$ ට අනුරූප ලක්ෂ්‍යයේ දී වක්‍රයට ඇඳි ස්පර්ශකයේ සමීකරණය සොයන්න.', 'A curve is given by the parametric equations $x = t^{2}$, $y = 2t$. Find the equation of the tangent to the curve at the point where $t = 2$.'), t('ලක්ෂ්‍යය $(4, 4)$, $\\frac{dy}{dx} = \\frac{1}{t} = \\frac{1}{2}$, $x - 2y + 4 = 0$', 'Point $(4, 4)$, $\\frac{dy}{dx} = \\frac{1}{t} = \\frac{1}{2}$, $x - 2y + 4 = 0$')),
  solve(t('$x + y - 3 = 0$ සහ $2x - y = 0$ සරල රේඛාවල ඡේදන ලක්ෂ්‍යය හරහා යන, $x - 2y = 0$ රේඛාවට ලම්බ වන සරල රේඛාවේ සමීකරණය සොයන්න.', 'Find the equation of the straight line that passes through the intersection of $x + y - 3 = 0$ and $2x - y = 0$ and is perpendicular to $x - 2y = 0$.'), t('ඡේදන ලක්ෂ්‍යය $(1, 2)$, $2x + y - 4 = 0$', 'They meet at $(1, 2)$, $2x + y - 4 = 0$')),
  solve(t('කේන්ද්‍රය $(2, 3)$ වන සහ $3x + 4y + 7 = 0$ රේඛාව ස්පර්ශ කරන වෘත්තයේ සමීකරණය සොයන්න.', 'Find the equation of the circle with centre $(2, 3)$ that touches the line $3x + 4y + 7 = 0$.'), '$r = \\frac{|6 + 12 + 7|}{5} = 5$, $(x-2)^{2} + (y-3)^{2} = 25$'),
  solve(t('$0 ≤ θ ≤ π$ සඳහා $cos 2θ + sin θ = 1$ සමීකරණය විසඳන්න.', 'Solve the equation $cos 2θ + sin θ = 1$ for $0 ≤ θ ≤ π$.'), '$sin θ (1 - 2 sin θ) = 0$, $θ = 0, \\frac{π}{6}, \\frac{5π}{6}, π$'),
]

export const pureB = (t) => [
  ask(t('$k ∈ ℝ$ යැයි ද, $α$ සහ $β$ යනු $x^{2} - kx + 4 = 0$ සමීකරණයේ මූල යැයි ද ගනිමු.', 'Let $k ∈ ℝ$ and let $α$ and $β$ be the roots of the equation $x^{2} - kx + 4 = 0$.'), '150', [
    point(t('මූල තාත්ත්වික සහ ප්‍රභින්න වීමට $k$ හි අගය පරාසය සොයන්න.', 'Find the values of $k$ for which the roots are real and distinct.'), t('$k^{2} - 16 > 0$, එනම් $k < -4$ හෝ $k > 4$', '$k^{2} - 16 > 0$, so $k < -4$ or $k > 4$'), '30'),
    point(t('$α^{2} + β^{2}$ යන්න $k$ ඇසුරෙන් ප්‍රකාශ කරන්න.', 'Express $α^{2} + β^{2}$ in terms of $k$.'), '$k^{2} - 8$', '30'),
    point(t('$α^{2}$ සහ $β^{2}$ මූල වන වර්ගජ සමීකරණය සොයන්න.', 'Find the quadratic equation whose roots are $α^{2}$ and $β^{2}$.'), '$x^{2} - (k^{2} - 8)x + 16 = 0$', '40'),
    group(t('$g(x) = x^{3} + ax^{2} + bx + 6$ හි සාධකයක් $(x-1)$ වේ. $g(x)$ යන්න $(x+1)$ න් බෙදූ විට ශේෂය 12 වේ.', '$(x-1)$ is a factor of $g(x) = x^{3} + ax^{2} + bx + 6$. When $g(x)$ is divided by $(x+1)$ the remainder is 12.'), [
      point(t('$a$ සහ $b$ සොයන්න.', 'Find $a$ and $b$.'), '$a = 0$, $b = -7$', '30'),
      point(t('$g(x)$ සම්පූර්ණයෙන් සාධකවලට වෙන් කරන්න.', 'Factorise $g(x)$ completely.'), '$(x-1)(x-2)(x+3)$', '20')])]),
  ask(t('සංකරණ සහ ශ්‍රේණි', 'Combinations and series'), '150', [
    group(t('පිරිමි ළමයින් 6 දෙනෙකු සහ ගැහැනු ළමයින් 4 දෙනෙකු අතුරෙන් 5 දෙනෙකුගේ කමිටුවක් තෝරනු ලැබේ. තේරිය හැකි ක්‍රම ගණන සොයන්න.', 'A committee of 5 is chosen from 6 boys and 4 girls. Find the number of ways when'), [
      point(t('කිසිදු සීමාවක් නොමැති නම්,', 'there is no restriction.'), '$^{10}C_{5} = 252$', '20'),
      point(t('හරියට ම ගැහැනු ළමයින් දෙදෙනෙකු සිටිය යුතු නම්,', 'there must be exactly two girls.'), '$^{4}C_{2} × ^{6}C_{3} = 120$', '25'),
      point(t('අඩු තරමින් එක් ගැහැනු ළමයෙකු වත් සිටිය යුතු නම්.', 'there must be at least one girl.'), '$252 - ^{6}C_{5} = 246$', '25')]),
    group(t('$r ∈ ℤ^{+}$ සඳහා $U_{r} = \\frac{1}{r(r+1)}$ යැයි ගනිමු.', 'Let $U_{r} = \\frac{1}{r(r+1)}$ for $r ∈ ℤ^{+}$.'), [
      point(t('$U_{r}$ භින්න භාගවලට වෙන් කරන්න.', 'Express $U_{r}$ in partial fractions.'), '$\\frac{1}{r} - \\frac{1}{r+1}$', '25'),
      point(t('$U_{1} + U_{2} + … + U_{n} = \\frac{n}{n+1}$ බව පෙන්වන්න.', 'Show that $U_{1} + U_{2} + … + U_{n} = \\frac{n}{n+1}$.'), t('අනුයාත පද කැපී ගොස් $1 - \\frac{1}{n+1}$ ලැබේ.', 'The middle terms cancel and leave $1 - \\frac{1}{n+1}$.'), '35'),
      point(t('අපරිමිත ශ්‍රේණිය අභිසාරී බව අපෝහනය කර එහි ඓක්‍යය සොයන්න.', 'Deduce that the infinite series is convergent and find its sum.'), t('$n → ∞$ විට $\\frac{n}{n+1} → 1$. ඓක්‍යය 1 වේ.', '$\\frac{n}{n+1} → 1$ as $n → ∞$. The sum is 1.'), '20')])]),
  ask(t('සංකීර්ණ සංඛ්‍යා', 'Complex numbers'), '150', [
    group(t('$w = \\sqrt{3} + i$ යැයි ගනිමු.', 'Let $w = \\sqrt{3} + i$.'), [
      point(t('$w$ යන්න $r(cos θ + i sin θ)$ ආකාරයෙන් ප්‍රකාශ කරන්න.', 'Express $w$ in the form $r(cos θ + i sin θ)$.'), '$2(cos \\frac{π}{6} + i sin \\frac{π}{6})$', '30'),
      point(t('$w^{6} = -64$ බව පෙන්වන්න.', 'Show that $w^{6} = -64$.'), '$2^{6}(cos π + i sin π) = -64$', '30')]),
    group(t('$z$ සංකීර්ණ සංඛ්‍යාව $|z-3| = 2$ සපුරාලයි.', 'The complex number $z$ satisfies $|z-3| = 2$.'), [
      point(t('ආගන්ඩ් සටහනේ $z$ නිරූපණය කරන ලක්ෂ්‍යයේ පථය අඳින්න.', 'Sketch the locus of the point that represents $z$ in the Argand diagram.'), t('කේන්ද්‍රය $(3, 0)$ සහ අරය 2 වන වෘත්තය.', 'The circle with centre $(3, 0)$ and radius 2.'), '30'),
      point(t('$|z|$ හි වැඩිතම සහ අඩුතම අගයන් සොයන්න.', 'Find the greatest and the least value of $|z|$.'), '5, 1', '30')]),
    point(t('$z^{2} = 3 + 4i$ සමීකරණය විසඳන්න.', 'Solve the equation $z^{2} = 3 + 4i$.'), '$z = ±(2 + i)$', '30')]),
  ask(t('$x ≠ 1$ සඳහා $f(x) = \\frac{x}{(x-1)^{2}}$ යැයි ගනිමු.', 'Let $f(x) = \\frac{x}{(x-1)^{2}}$ for $x ≠ 1$.'), '150', [
    point(t("$f′(x) = \\frac{-(x+1)}{(x-1)^{3}}$ බව පෙන්වන්න.", "Show that $f′(x) = \\frac{-(x+1)}{(x-1)^{3}}$."), '$\\frac{(x-1)^{2} - 2x(x-1)}{(x-1)^{4}} = \\frac{-(x+1)}{(x-1)^{3}}$', '40'),
    point(t('හැරුම් ලක්ෂ්‍යයේ ඛණ්ඩාංක සහ එහි ස්වභාවය සොයන්න.', 'Find the coordinates of the turning point and its nature.'), t('$(-1, -\\frac{1}{4})$, අවමයකි', '$(-1, -\\frac{1}{4})$, a minimum'), '30'),
    point(t('ස්පර්ශෝන්මුඛවල සමීකරණ ලියන්න.', 'Write the equations of the asymptotes.'), '$x = 1$, $y = 0$', '20'),
    point(t('$y = f(x)$ හි ප්‍රස්තාරයේ දළ සටහනක් අඳින්න.', 'Sketch the graph of $y = f(x)$.'), t('මූල ලක්ෂ්‍යය හරහා යයි. $x → 1$ විට දෙපැත්තෙන් ම $+∞$ දක්වා යයි.', 'It passes through the origin and goes to $+∞$ on both sides of $x = 1$.'), '30'),
    point(t('$k > 0$ විට $x = k(x-1)^{2}$ සමීකරණයට තාත්ත්වික මූල කීයක් තිබේ ද?', 'How many real roots does the equation $x = k(x-1)^{2}$ have when $k > 0$?'), t('දෙකකි. $y = k$ රේඛාව වක්‍රය ලක්ෂ්‍ය දෙකක දී කපයි.', 'Two. The line $y = k$ cuts the curve at two points.'), '30')]),
  ask(t('අනුකලනය', 'Integration'), '150', [
    group(t('$\\frac{x}{(x+1)(x+2)}$ සලකන්න.', 'Consider $\\frac{x}{(x+1)(x+2)}$.'), [
      point(t('එය භින්න භාගවලට වෙන් කරන්න.', 'Express it in partial fractions.'), '$\\frac{2}{x+2} - \\frac{1}{x+1}$', '20'),
      point(t('එනයින් $∫ \\frac{x}{(x+1)(x+2)} dx$ සොයන්න.', 'Hence find $∫ \\frac{x}{(x+1)(x+2)} dx$.'), '$2 ln |x+2| - ln |x+1| + C$', '30')]),
    point(t('කොටස් වශයෙන් අනුකලනය භාවිතයෙන් $∫_{0}^{1} x e^{x} dx$ අගයන්න.', 'Use integration by parts to evaluate $∫_{0}^{1} x e^{x} dx$.'), '$e - (e - 1) = 1$', '45'),
    point(t('$∫_{0}^{a} f(x) dx = ∫_{0}^{a} f(a-x) dx$ බව භාවිත කර, $∫_{0}^{π/2} \\frac{sin x}{sin x + cos x} dx = \\frac{π}{4}$ බව පෙන්වන්න.', 'Use $∫_{0}^{a} f(x) dx = ∫_{0}^{a} f(a-x) dx$ to show that $∫_{0}^{π/2} \\frac{sin x}{sin x + cos x} dx = \\frac{π}{4}$.'), t('$I = ∫_{0}^{π/2} \\frac{cos x}{sin x + cos x} dx$ ද වේ. එකතු කිරීමෙන් $2I = \\frac{π}{2}$.', 'Also $I = ∫_{0}^{π/2} \\frac{cos x}{sin x + cos x} dx$. Adding, $2I = \\frac{π}{2}$.'), '55')]),
  ask(t('$S ≡ x^{2} + y^{2} - 4x - 6y - 12 = 0$ වෘත්තය සලකන්න.', 'Consider the circle $S ≡ x^{2} + y^{2} - 4x - 6y - 12 = 0$.'), '150', [
    point(t('$S$ හි කේන්ද්‍රය සහ අරය සොයන්න.', 'Find the centre and the radius of $S$.'), '$(2, 3)$, 5', '30'),
    point(t('$A(5, 7)$ ලක්ෂ්‍යය $S$ මත පිහිටන බව පෙන්වා, එහි දී $S$ ට ඇඳි ස්පර්ශකයේ සමීකරණය සොයන්න.', 'Show that $A(5, 7)$ lies on $S$ and find the equation of the tangent to $S$ at $A$.'), '$3^{2} + 4^{2} = 25$, $3x + 4y - 43 = 0$', '40'),
    point(t('$P(14, 8)$ සිට $S$ ට ඇඳි ස්පර්ශකයක දිග සොයන්න.', 'Find the length of a tangent drawn from $P(14, 8)$ to $S$.'), '$\\sqrt{12^{2} + 5^{2} - 25} = 12$', '40'),
    point(t('$x$-අක්ෂයෙන් $S$ මත කැපෙන ජ්‍යායේ දිග සොයන්න.', 'Find the length of the chord that $S$ cuts on the $x$-axis.'), '$2\\sqrt{25 - 9} = 8$', '40')]),
  ask(t('ත්‍රිකෝණමිතිය', 'Trigonometry'), '150', [
    group(t('$cos(A+B)$ හි ප්‍රසාරණය භාවිතයෙන්', 'Use the expansion of $cos(A+B)$ to'), [
      point(t('$cos 3θ = 4 cos^{3} θ - 3 cos θ$ බව පෙන්වන්න.', 'show that $cos 3θ = 4 cos^{3} θ - 3 cos θ$.'), '$cos 2θ cos θ - sin 2θ sin θ = (2 cos^{2} θ - 1) cos θ - 2(1 - cos^{2} θ) cos θ$', '40'),
      point(t('එනයින් $0 ≤ θ ≤ π$ සඳහා $8 cos^{3} θ - 6 cos θ = 1$ විසඳන්න.', 'hence solve $8 cos^{3} θ - 6 cos θ = 1$ for $0 ≤ θ ≤ π$.'), '$cos 3θ = \\frac{1}{2}$, $θ = \\frac{π}{9}, \\frac{5π}{9}, \\frac{7π}{9}$', '45')]),
    group(t('$ABC$ ත්‍රිකෝණයේ $a = 7$, $b = 5$ සහ $c = 3$ වේ.', 'In the triangle $ABC$, $a = 7$, $b = 5$ and $c = 3$.'), [
      point(t('$A$ කෝණය සොයන්න.', 'Find the angle $A$.'), '$cos A = \\frac{25 + 9 - 49}{30} = -\\frac{1}{2}$, $A = 120°$', '35'),
      point(t('ත්‍රිකෝණයේ වර්ගඵලය සොයන්න.', 'Find the area of the triangle.'), '$\\frac{1}{2} × 5 × 3 × \\frac{\\sqrt{3}}{2} = \\frac{15\\sqrt{3}}{4}$', '30')])]),
]

// Paper II: mechanics, vectors, probability and statistics.
export const appliedA = (t) => [
  solve(t('අංශුවක් බිම සිට $u$ වේගයෙන් සිරස් ව ඉහළට ප්‍රක්ෂේප කරන මොහොතේ ම, එම සිරස් රේඛාවේ බිම සිට $h$ උසක් ඉහළින් තවත් අංශුවක් නිශ්චලතාවයෙන් මුදා හරිනු ලැබේ. අංශු දෙක ගැටීමට ගත වන කාලය සොයන්න.', 'A particle is projected vertically upwards from the ground with speed $u$. At the same moment another particle is released from rest at a height $h$ on the same vertical line. Find the time taken for the particles to collide.'), '$ut - \\frac{1}{2} gt^{2} + \\frac{1}{2} gt^{2} = h$, $t = \\frac{h}{u}$'),
  solve(t('සුමට තිරස් මේසයක් මත $u$ වේගයෙන් චලනය වන ස්කන්ධය $2m$ වූ $P$ අංශුවක්, නිශ්චල ව ඇති ස්කන්ධය $m$ වූ $Q$ අංශුවක් සමඟ සරල ව ගැටේ. ප්‍රත්‍යාගති සංගුණකය $\\frac{1}{2}$ නම් ගැටුමට පසු අංශුවල ප්‍රවේග සොයන්න.', 'A particle $P$ of mass $2m$ moving with speed $u$ on a smooth horizontal table collides directly with a particle $Q$ of mass $m$ at rest. The coefficient of restitution is $\\frac{1}{2}$. Find the velocities after the collision.'), '$2v_{P} + v_{Q} = 2u$, $v_{Q} - v_{P} = \\frac{u}{2}$; $v_{P} = \\frac{u}{2}$, $v_{Q} = u$'),
  solve(t('ස්කන්ධ $3m$ සහ $m$ වූ අංශු දෙකක්, අචල සුමට කප්පියක් මතින් යන සැහැල්ලු අවිතන්‍ය තන්තුවකින් සම්බන්ධ කර නිශ්චලතාවයෙන් මුදා හරිනු ලැබේ. ත්වරණය සහ තන්තුවේ ආතතිය සොයන්න.', 'Two particles of mass $3m$ and $m$ are joined by a light inextensible string that passes over a fixed smooth pulley. They are released from rest. Find the acceleration and the tension in the string.'), '$a = \\frac{g}{2}$, $T = \\frac{3mg}{2}$'),
  solve(t('ස්කන්ධය 1000 kg වන මෝටර් රථයක් 20 kW නියත ජවයකින් තිරස් පාරක ගමන් කරයි. ප්‍රතිරෝධය 500 N නම්, වේගය $20 m s^{-1}$ වන මොහොතේ ත්වරණය සොයන්න.', 'A car of mass 1000 kg moves on a level road with a constant power of 20 kW against a resistance of 500 N. Find its acceleration when its speed is $20 m s^{-1}$.'), '$\\frac{20000}{20} - 500 = 1000a$, $a = 0.5$ $\\ce{m s^{-2}}$'),
  solve(t('සුපුරුදු අංකනයෙන් $a = 2i + 3j$ සහ $b = 3i - 2j$ යැයි ගනිමු. $a$ සහ $b$ එකිනෙකට ලම්බ බව පෙන්වා $|a + b|$ සොයන්න.', 'In the usual notation let $a = 2i + 3j$ and $b = 3i - 2j$. Show that $a$ and $b$ are perpendicular and find $|a + b|$.'), '$a·b = 6 - 6 = 0$, $|5i + j| = \\sqrt{26}$'),
  solve(t('බර $W$ වූ අංශුවක් තිරසට $30°$ ක් ආනත රළු තලයක් මත ලිස්සා යාමට ආසන්න ව සමතුලිත ව පවතී. ඝර්ෂණ සංගුණකය සහ, අංශුව තලය දිගේ ඉහළට යන්තම් චලනය කිරීමට තලයට සමාන්තර ව යෙදිය යුතු බලය සොයන්න.', 'A particle of weight $W$ is on the point of sliding down a rough plane inclined at $30°$ to the horizontal. Find the coefficient of friction and the force parallel to the plane that will just move the particle up the plane.'), '$μ = tan 30° = \\frac{1}{\\sqrt{3}}$, $P = \\frac{W}{2} + \\frac{W}{2} = W$'),
  solve(t('$A$ සහ $B$ සිද්ධි සඳහා $P(A) = \\frac{1}{2}$, $P(B) = \\frac{1}{3}$ සහ $P(A ∪ B) = \\frac{2}{3}$ වේ. $P(A ∩ B)$ සොයා, $A$ සහ $B$ ස්වායත්ත ද යන්න නිර්ණය කරන්න.', 'For the events $A$ and $B$, $P(A) = \\frac{1}{2}$, $P(B) = \\frac{1}{3}$ and $P(A ∪ B) = \\frac{2}{3}$. Find $P(A ∩ B)$ and determine whether $A$ and $B$ are independent.'), t('$\\frac{1}{6} = P(A)P(B)$. ස්වායත්ත වේ.', '$\\frac{1}{6} = P(A)P(B)$. They are independent.')),
  solve(t('මල්ලක රතු බෝල 3 ක් සහ නිල් බෝල 5 ක් ඇත. ප්‍රතිස්ථාපනයෙන් තොර ව බෝල දෙකක් එකකට පසු එකක් ඉවතට ගනු ලැබේ. ඒවා එකම පාටින් යුක්ත වීමේ සම්භාවිතාව සොයන්න.', 'A bag contains 3 red balls and 5 blue balls. Two balls are taken out one after the other without replacement. Find the probability that they are of the same colour.'), '$\\frac{3}{8} × \\frac{2}{7} + \\frac{5}{8} × \\frac{4}{7} = \\frac{13}{28}$'),
  solve(t('3, 5, 7, 10 සහ $x$ යන සංඛ්‍යා පහේ මධ්‍යන්‍යය 6 වේ. $x$ හි අගය සහ සංඛ්‍යාවල විචලතාව සොයන්න.', 'The mean of the five numbers 3, 5, 7, 10 and $x$ is 6. Find $x$ and the variance of the numbers.'), '$x = 5$, $\\frac{9 + 1 + 1 + 16 + 1}{5} = 5.6$'),
  solve(t('අංශුවක් විස්තාරය 5 cm සහ ආවර්ත කාලය $π$ s වන සරල අනුවර්තී චලිතයක යෙදේ. එහි උපරිම වේගය සහ, කේන්ද්‍රයේ සිට 3 cm දුරින් දී වේගය සොයන්න.', 'A particle moves in simple harmonic motion with amplitude 5 cm and period $π$ s. Find its greatest speed and its speed when it is 3 cm from the centre.'), '$ω = 2$; 10 $\\ce{cm s^{-1}}$; $2\\sqrt{25 - 9} = 8$ $\\ce{cm s^{-1}}$'),
]

export const appliedB = (t) => [
  ask(t('දුම්රියක් $A$ නැවතුමෙන් නිශ්චලතාවයෙන් ගමන් අරඹා $0.5 m s^{-2}$ ඒකාකාර ත්වරණයෙන් තත්පර 40 ක් ද, ඉන්පසු ඒකාකාර ප්‍රවේගයෙන් ද ගමන් කර, $1 m s^{-2}$ ඒකාකාර මන්දනයෙන් $B$ නැවතුමේ නවතී. $AB = 4 km$ වේ.', 'A train starts from rest at station $A$, moves with a uniform acceleration of $0.5 m s^{-2}$ for 40 seconds, then with uniform velocity, and comes to rest at station $B$ with a uniform retardation of $1 m s^{-2}$. $AB = 4 km$.'), '150', [
    point(t('චලිතය සඳහා ප්‍රවේග-කාල ප්‍රස්තාරය අඳින්න.', 'Draw the velocity-time graph of the motion.'), t('උස 20 වන ත්‍රපීසියමක්.', 'A trapezium of height 20.'), '30'),
    point(t('ත්වරණය වන විට සහ මන්දනය වන විට ගමන් කළ දුර වෙන වෙන ම සොයන්න.', 'Find the distances travelled while accelerating and while slowing down.'), '400 m, 200 m', '40'),
    point(t('ගමනට ගත වූ මුළු කාලය සොයන්න.', 'Find the total time of the journey.'), '$40 + \\frac{3400}{20} + 20 = 230$ s', '40'),
    point(t('ගමනේ මධ්‍යක වේගය සොයන්න.', 'Find the average speed of the journey.'), '$\\frac{4000}{230} ≈ 17.4$ $\\ce{m s^{-1}}$', '40')]),
  ask(t('රූපයේ දැක්වෙන පරිදි, ස්කන්ධය $m$ වූ $P$ අංශුවක් දිග $a$ වූ සැහැල්ලු අවිතන්‍ය තන්තුවකින් $O$ අචල ලක්ෂ්‍යයට සම්බන්ධ කර ඇත. $P$ නිශ්චල ව එල්ලෙන විට එයට $u$ තිරස් ප්‍රවේගයක් දෙනු ලැබේ.', 'As shown in the figure, a particle $P$ of mass $m$ is joined to a fixed point $O$ by a light inextensible string of length $a$. While $P$ hangs at rest it is given a horizontal velocity $u$.'), '150', [
    point(t('$OP$ යටි අත් සිරස සමඟ $θ$ කෝණයක් සාදන විට $P$ හි වේගය $v$ නම් $v^{2} = u^{2} - 2ga(1 - cos θ)$ බව පෙන්වන්න.', 'When $OP$ makes an angle $θ$ with the downward vertical the speed of $P$ is $v$. Show that $v^{2} = u^{2} - 2ga(1 - cos θ)$.'), t('ශක්ති සංස්ථිතිය: $\\frac{1}{2} mu^{2} = \\frac{1}{2} mv^{2} + mga(1 - cos θ)$', 'Conservation of energy: $\\frac{1}{2} mu^{2} = \\frac{1}{2} mv^{2} + mga(1 - cos θ)$'), '40'),
    point(t('එම පිහිටීමේ දී තන්තුවේ ආතතිය සොයන්න.', 'Find the tension in the string in that position.'), '$T = mg(3 cos θ - 2) + \\frac{mu^{2}}{a}$', '50'),
    point(t('$P$ සම්පූර්ණ වෘත්ත චලිතයේ යෙදීම සඳහා $u$ හි අඩුතම අගය සොයන්න.', 'Find the least value of $u$ for which $P$ moves in complete circles.'), '$\\sqrt{5ga}$', '40'),
    point(t('එම අවස්ථාවේ දී පහළ ම ලක්ෂ්‍යයේ ආතතිය සොයන්න.', 'In that case find the tension at the lowest point.'), '$6mg$', '20')], figure('loop', 24)),
  ask(t('ස්වාභාවික දිග $a$ සහ ප්‍රත්‍යාස්ථතා මාපාංකය $2mg$ වූ සැහැල්ලු ප්‍රත්‍යාස්ථ තන්තුවක එක් කෙළවරක් සිවිලිමට ද, අනෙක් කෙළවර ස්කන්ධය $m$ වූ අංශුවකට ද සම්බන්ධ කර ඇත.', 'One end of a light elastic string of natural length $a$ and modulus of elasticity $2mg$ is fixed to a ceiling and the other end to a particle of mass $m$.'), '150', [
    point(t('සමතුලිත පිහිටීමේ දී තන්තුවේ විතතිය සොයන්න.', 'Find the extension of the string in equilibrium.'), '$\\frac{2mg e}{a} = mg$, $e = \\frac{a}{2}$', '30'),
    group(t('අංශුව සමතුලිත පිහිටීමේ සිට තවත් $\\frac{a}{4}$ දුරක් පහළට ඇද මුදා හරිනු ලැබේ.', 'The particle is pulled down a further $\\frac{a}{4}$ from the equilibrium position and released.'), [
      point(t('එහි චලිතය සරල අනුවර්තී බව පෙන්වන්න.', 'Show that it moves in simple harmonic motion.'), t('සමතුලිත පිහිටීමේ සිට විස්ථාපනය $x$ විට ත්වරණය $-\\frac{2g}{a} x$ වේ. $\\frac{a}{4} < \\frac{a}{2}$ බැවින් තන්තුව බුරුල් නොවේ.', 'At displacement $x$ from equilibrium the acceleration is $-\\frac{2g}{a} x$. As $\\frac{a}{4} < \\frac{a}{2}$ the string never goes slack.'), '50'),
      point(t('ආවර්ත කාලය සොයන්න.', 'Find the period.'), '$2π\\sqrt{\\frac{a}{2g}}$', '30'),
      point(t('අංශුවේ උපරිම වේගය සොයන්න.', 'Find the greatest speed of the particle.'), '$\\frac{a}{4}\\sqrt{\\frac{2g}{a}} = \\frac{1}{4}\\sqrt{2ga}$', '40')])]),
  ask(t('දෛශික සහ බල පද්ධති', 'Vectors and systems of forces'), '150', [
    group(t('$O$ මූලයට සාපේක්ෂ ව $A$ සහ $B$ හි පිහිටුම් දෛශික $a$ සහ $b$ වේ. $C$ යනු $AB$ හි මධ්‍ය ලක්ෂ්‍යය ද, $D$ යනු $OD:DB = 2:1$ වන පරිදි $OB$ මත ලක්ෂ්‍යය ද වේ. $OC$ සහ $AD$ රේඛා $E$ හි දී හමු වේ.', 'The position vectors of $A$ and $B$ from the origin $O$ are $a$ and $b$. $C$ is the mid-point of $AB$ and $D$ is the point on $OB$ such that $OD:DB = 2:1$. $OC$ and $AD$ meet at $E$.'), [
      point(t('$OC$ සහ $AD$ දෛශික $a$ සහ $b$ ඇසුරෙන් ලියන්න.', 'Write the vectors $OC$ and $AD$ in terms of $a$ and $b$.'), '$\\frac{1}{2}(a + b)$, $\\frac{2}{3}b - a$', '30'),
      point(t('$OE:EC$ අනුපාතය සොයන්න.', 'Find the ratio $OE:EC$.'), '$OE = \\frac{2}{5}(a + b)$, 4 : 1', '40')]),
    group(t('පැත්තක දිග $l$ වූ $ABCD$ සමචතුරස්‍රයේ $AB$, $BC$, $CD$ සහ $DA$ දිගේ පිළිවෙළින් $P$, $2P$, $3P$ සහ $4P$ බල ක්‍රියා කරයි.', 'Forces $P$, $2P$, $3P$ and $4P$ act along the sides $AB$, $BC$, $CD$ and $DA$ of a square $ABCD$ of side $l$.'), [
      point(t('සම්ප්‍රයුක්ත බලයේ විශාලත්වය සහ දිශාව සොයන්න.', 'Find the magnitude and the direction of the resultant.'), t('$2\\sqrt{2} P$, $CA$ දිශාවට සමාන්තර ව', '$2\\sqrt{2} P$, parallel to $CA$'), '45'),
      point(t('$A$ වටා පද්ධතියේ ඝූර්ණය සොයන්න.', 'Find the moment of the system about $A$.'), '$2Pl + 3Pl = 5Pl$', '35')])]),
  ask(t('රූපයේ දැක්වෙන පරිදි, දිග $2a$ සහ බර $W$ වූ ඒකාකාර ඉණිමඟක් එක් කෙළවරක් රළු තිරස් බිමක ද අනෙක් කෙළවර සුමට සිරස් බිත්තියක ද තබා තිරසට $60°$ ක් ආනත ව සමතුලිත ව පවතී.', 'As shown in the figure, a uniform ladder of length $2a$ and weight $W$ rests at $60°$ to the horizontal with one end on rough horizontal ground and the other against a smooth vertical wall.'), '150', [
    point(t('ඉණිමඟ මත ක්‍රියා කරන බල ලකුණු කරන්න.', 'Mark the forces acting on the ladder.'), t('බර, බිමෙන් අභිලම්බ ප්‍රතික්‍රියාව සහ ඝර්ෂණය, බිත්තියෙන් අභිලම්බ ප්‍රතික්‍රියාව.', 'Weight, normal reaction and friction at the ground, normal reaction at the wall.'), '25'),
    point(t('බිත්තියෙන් ඇති වන ප්‍රතික්‍රියාව සොයන්න.', 'Find the reaction at the wall.'), '$S × 2a sin 60° = Wa cos 60°$, $S = \\frac{\\sqrt{3}}{6} W$', '40'),
    point(t('බිමේ දී අභිලම්බ ප්‍රතික්‍රියාව සහ ඝර්ෂණ බලය සොයන්න.', 'Find the normal reaction and the friction at the ground.'), '$R = W$, $F = \\frac{\\sqrt{3}}{6} W$', '35'),
    point(t('බර $2W$ වූ මිනිසෙකුට ඉණිමඟේ ඉහළ කෙළවරට ම නැගීමට හැකි වන්නේ ඝර්ෂණ සංගුණකය $μ ≥ \\frac{5\\sqrt{3}}{18}$ නම් පමණක් බව පෙන්වන්න.', 'Show that a man of weight $2W$ can climb to the top of the ladder only if the coefficient of friction $μ ≥ \\frac{5\\sqrt{3}}{18}$.'), '$F = S = \\frac{5\\sqrt{3}}{6} W$, $R = 3W$, $μ ≥ \\frac{F}{R}$', '50')], figure('ladder', 24)),
  ask(t('ස්කන්ධ කේන්ද්‍රය', 'Centre of mass'), '150', [
    point(t('උස $h$ වූ ඒකාකාර ඝන සෘජු වෘත්තාකාර කේතුවක ස්කන්ධ කේන්ද්‍රය, ශීර්ෂයේ සිට $\\frac{3h}{4}$ දුරකින් පිහිටන බව අනුකලනයෙන් පෙන්වන්න.', 'Show by integration that the centre of mass of a uniform solid right circular cone of height $h$ is at a distance $\\frac{3h}{4}$ from its vertex.'), '$\\frac{∫_{0}^{h} x^{3} dx}{∫_{0}^{h} x^{2} dx} = \\frac{3h}{4}$', '60'),
    point(t('එම කේතුවේ පතුලට, එයට සමාන අරය $r$ වූ එම ද්‍රව්‍යයෙන් ම සෑදූ ඝන අර්ධ ගෝලයක් අලවනු ලැබේ. සංයුක්ත වස්තුවේ ස්කන්ධ කේන්ද්‍රය පොදු පතුලේ සිට කේතුව දෙසට $\\frac{h^{2} - 3r^{2}}{4(h + 2r)}$ දුරකින් පිහිටන බව පෙන්වන්න.', 'A solid hemisphere of the same material and the same radius $r$ is fixed to the base of the cone. Show that the centre of mass of the whole body is at a distance $\\frac{h^{2} - 3r^{2}}{4(h + 2r)}$ from the common base, towards the cone.'), t('කේතුව: ස්කන්ධය $\\frac{1}{3}πr^{2}hρ$, දුර $\\frac{h}{4}$. අර්ධ ගෝලය: ස්කන්ධය $\\frac{2}{3}πr^{3}ρ$, දුර $-\\frac{3r}{8}$.', 'Cone: mass $\\frac{1}{3}πr^{2}hρ$, distance $\\frac{h}{4}$. Hemisphere: mass $\\frac{2}{3}πr^{3}ρ$, distance $-\\frac{3r}{8}$.'), '60'),
    point(t('අර්ධ ගෝලයේ වක්‍ර පෘෂ්ඨයේ ඕනෑම ලක්ෂ්‍යයක් තිරස් මේසයක ස්පර්ශ වන විට වස්තුව සමතුලිත ව පවතී නම් $h$ සොයන්න.', 'The body rests in equilibrium with any point of the curved surface of the hemisphere on a horizontal table. Find $h$.'), t('ස්කන්ධ කේන්ද්‍රය පොදු පතුලේ කේන්ද්‍රයේ පිහිටයි, $h = \\sqrt{3} r$', 'The centre of mass is at the centre of the common base, $h = \\sqrt{3} r$'), '30')]),
  ask(t('සම්භාවිතාව සහ සංඛ්‍යානය', 'Probability and statistics'), '150', [
    group(t('කම්හලක නිෂ්පාදනයෙන් 60% ක් $A$ යන්ත්‍රයෙන් ද 40% ක් $B$ යන්ත්‍රයෙන් ද ලැබේ. $A$ හි නිෂ්පාදනයෙන් 2% ක් ද $B$ හි නිෂ්පාදනයෙන් 5% ක් ද දෝෂ සහිත ය. අහඹු ලෙස භාණ්ඩයක් තෝරනු ලැබේ.', 'In a factory 60% of the items are made by machine $A$ and 40% by machine $B$. 2% of the items from $A$ and 5% of those from $B$ are defective. An item is chosen at random.'), [
      point(t('එය දෝෂ සහිත වීමේ සම්භාවිතාව සොයන්න.', 'Find the probability that it is defective.'), '$0.6 × 0.02 + 0.4 × 0.05 = 0.032$', '40'),
      point(t('එය දෝෂ සහිත බව දී ඇති විට, $A$ යන්ත්‍රයෙන් නිපදවූ එකක් වීමේ සම්භාවිතාව සොයන්න.', 'Given that it is defective, find the probability that it was made by $A$.'), '$\\frac{0.012}{0.032} = \\frac{3}{8}$', '40')]),
    group(t('සිසුන් 20 දෙනෙකුගේ ලකුණු: 0 – 20: 3 දෙනෙක්, 20 – 40: 5 දෙනෙක්, 40 – 60: 8 දෙනෙක්, 60 – 80: 3 දෙනෙක්, 80 – 100: 1 කෙනෙක්.', 'The marks of 20 students: 0 – 20: 3 students, 20 – 40: 5 students, 40 – 60: 8 students, 60 – 80: 3 students, 80 – 100: 1 student.'), [
      point(t('මධ්‍යන්‍යය නිමානය කරන්න.', 'Estimate the mean.'), '$\\frac{880}{20} = 44$', '35'),
      point(t('සම්මත අපගමනය නිමානය කරන්න.', 'Estimate the standard deviation.'), '$\\sqrt{2380 - 44^{2}} = \\sqrt{444} ≈ 21.1$', '35')])]),
]
