// The periodic table as rows of 18, with the two series underneath.
const S = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ')
const el = (n) => [n, S[n - 1]]
const run = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => el(from + i))
const gap = (n) => Array(n).fill(null)

export const PERIODS = [
  [el(1), ...gap(16), el(2)],
  [el(3), el(4), ...gap(10), ...run(5, 10)],
  [el(11), el(12), ...gap(10), ...run(13, 18)],
  run(19, 36),
  run(37, 54),
  [el(55), el(56), ['', 'La-Lu'], ...run(72, 86)],
  [el(87), el(88), ['', 'Ac-Lr'], ...run(104, 118)],
]
export const SERIES = [[...gap(2), ...run(57, 71), null], [...gap(2), ...run(89, 103), null]]
