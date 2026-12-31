// Coloured pictures for the "start something" row, drawn on a 64 x 56 grid.
const TONES = {
  blue: ['#2f8f7e', '#0f5a50'], coral: ['#d9a07a', '#a9603c'], violet: ['#4a8b86', '#1d5257'], teal: ['#6dbba6', '#2a7f6f'],
  amber: ['#e0bb68', '#b8862f'], pink: ['#c98d8a', '#8c4a50'], sky: ['#8bb9bd', '#4a7f88'], ink: ['#3d6b62', '#0d2b27'],
}
const W = '#fff'
const line = (d, o = {}) => <path d={d} fill="none" stroke={W} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" {...o} />
const page = (f, x = 15, y = 4, w = 34, h = 48) => <rect x={x} y={y} width={w} height={h} rx="5" fill={f} />

const ART = {
  templates: ['violet', (f) => <><rect x="10" y="6" width="20" height="26" rx="5" fill={f} /><rect x="34" y="6" width="20" height="16" rx="5" fill={f} opacity=".55" /><rect x="10" y="36" width="20" height="14" rx="5" fill={f} opacity=".55" /><rect x="34" y="26" width="20" height="24" rx="5" fill={f} /></>],
  blank: ['teal', (f) => <>{page(f)}{line('M32 20v18M23 29h18', { strokeWidth: 3 })}</>],
  paper: ['blue', (f) => <>{page(f)}{line('M23 14h18')}{line('M22 24h2M29 24h13M22 32h2M29 32h13M22 40h2M29 40h9')}</>],
  diary: ['pink', (f) => <><rect x="14" y="4" width="38" height="48" rx="5" fill={f} /><path d="M14 9a5 5 0 0 1 5-5h3v48h-3a5 5 0 0 1-5-5z" fill="#00000024" /><circle cx="37" cy="20" r="8" fill={W} /><path d="M33.500 18.500v1M40.500 18.500v1M33.500 22.500c2 2.500 5 2.500 7 0" fill="none" stroke="#8c4a50" strokeWidth="1.800" strokeLinecap="round" />{line('M29 36h16M29 43h10')}</>],
  cover: ['coral', (f) => <><rect x="21" y="6" width="32" height="46" rx="4" fill="#efd9cb" />{page(f, 13, 4, 35, 48)}<path d="M13 9a5 5 0 0 1 5-5h2v48h-2a5 5 0 0 1-5-5z" fill="#00000024" /><circle cx="34" cy="19" r="7" fill="#ffffffd9" />{line('M27 35h14M30 42h8')}</>],
  post: ['pink', (f) => <><rect x="10" y="6" width="44" height="44" rx="9" fill={f} /><path d="M32 39S20 32 20 24.500C20 17.500 29 16 32 22c3-6 12-4.500 12 2.500C44 32 32 39 32 39z" fill={W} /></>],
  story: ['violet', (f) => <><rect x="18" y="2" width="28" height="52" rx="7" fill={f} />{line('M27 8h10', { strokeWidth: 2 })}<circle cx="32" cy="27" r="8" fill="none" stroke={W} strokeWidth="2.600" /><circle cx="32" cy="27" r="3" fill={W} />{line('M26 45h12')}</>],
  slides: ['amber', (f) => <><rect x="5" y="8" width="54" height="36" rx="6" fill={f} />{line('M14 19h14M14 26h14M14 33h9')}<path d="M43 17v9h9a9 9 0 1 1-9-9z" fill={W} /><path d="M46.500 14a9 9 0 0 1 8.500 8.500h-8.500z" fill="#ffffffb3" />{line('M24 51h16', { stroke: '#c99c42' })}</>],
  thumb: ['coral', (f) => <><rect x="5" y="9" width="54" height="38" rx="9" fill={f} /><path d="M27 19.500v17a1.500 1.500 0 0 0 2.300 1.200l13-8.500a1.500 1.500 0 0 0 0-2.400l-13-8.500a1.500 1.500 0 0 0-2.300 1.200z" fill={W} /></>],
  banner: ['sky', (f) => <><rect x="4" y="11" width="56" height="34" rx="6" fill={f} /><path d="M4 39l15-13 11 9 9-7 21 14a6 6 0 0 1-6 3H10a6 6 0 0 1-6-6z" fill="#ffffffa6" /><circle cx="46" cy="21" r="4.500" fill={W} /></>],
  cert: ['teal', (f) => <><rect x="5" y="7" width="54" height="37" rx="5" fill={f} /><rect x="10" y="12" width="44" height="27" rx="2" fill="none" stroke="#ffffff8c" strokeWidth="1.500" />{line('M18 20h20M18 27h13')}<path d="M40 36l-3 17 7-4 7 4-3-17z" fill="#b8862f" /><circle cx="44" cy="33" r="8" fill="#e0bb68" /><circle cx="44" cy="33" r="3.500" fill={W} /></>],
  flyer: ['teal', (f) => <>{page(f)}<path d="M15 9a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v13L37 27 15 20z" fill="#ffffff59" />{line('M23 33h18M23 40h11')}<circle cx="40" cy="13" r="3.500" fill={W} /></>],
  card: ['ink', (f) => <><rect x="14" y="7" width="46" height="29" rx="5" fill="#cbdcd6" /><rect x="4" y="16" width="50" height="32" rx="5" fill={f} /><circle cx="17" cy="29" r="5.500" fill="#e0bb68" />{line('M29 27h16M29 34h11M12 41h9')}</>],
  logo: ['blue', (f) => <><circle cx="32" cy="28" r="24" fill={f} /><path d="M32 13l13 7.500v15L32 43l-13-7.500v-15z" fill="none" stroke={W} strokeWidth="2.800" strokeLinejoin="round" /><circle cx="32" cy="28" r="5" fill="#e0bb68" /></>],
  ai: ['pink', (f) => <><rect x="8" y="8" width="44" height="40" rx="9" fill={f} /><path d="M29 15l3.500 9.500L42 28l-9.500 3.500L29 41l-3.500-9.500L16 28l9.500-3.500z" fill={W} /><path d="M51 3l2 5.500L58.500 10.500 53 12.500 51 18l-2-5.500L43.500 10.500 49 8.500z" fill="#d3a84c" /></>],
  uploads: ['sky', (f) => <><path d="M18 46a13 13 0 0 1-1.500-25.900A17 17 0 0 1 49 22a12 12 0 0 1-2 24z" fill={f} />{line('M32 39V25M26 30.500l6-6 6 6', { strokeWidth: 3 })}</>],
  convert: ['ink', (f) => <><rect x="4" y="8" width="32" height="32" rx="7" fill="#cbdcd6" /><text x="20" y="30" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0d3b33">FM</text><rect x="27" y="17" width="33" height="33" rx="7" fill={f} /><text x="43.500" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={W}>අ</text></>],
  custom: ['violet', (f) => <><rect x="12" y="8" width="40" height="40" rx="7" fill={f} opacity=".22" /><path d="M20 17v22h24" fill="none" stroke={f} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 6" /><path d="M24 32L42 14M33 14h9v9M24 23v9h9" fill="none" stroke="#1d5257" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></>],
}

export default function QuickIcon({ name }) {
  const [tone, art] = ART[name]
  const [from, to] = TONES[tone]
  return (
    <svg className="quick-icon" viewBox="0 0 64 56" aria-hidden="true">
      <defs><linearGradient id={'qi-' + name} x1="0" y1="0" x2="1" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient></defs>
      {art(`url(#qi-${name})`)}
    </svg>
  )
}
