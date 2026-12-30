import { tr } from './i18n.js'
export const BRAND = { name: 'RawDesign', tagline: tr('ගුරුවරුන්ගේ design studio එක') }

export const Mark = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="6" fill="#1433c4" /><path d="M20 0h14a6 6 0 0 1 6 6v14A20 20 0 0 1 20 0z" fill="#ff6a4d" /><path d="M0 40V20l20 20z" fill="#fff" /><circle cx="12" cy="12" r="5" fill="#fff" /></svg>
)
export const Logo = () => <span className="logo"><Mark /><span>Raw<b>Design</b></span></span>
