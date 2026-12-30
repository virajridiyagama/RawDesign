import { fmAbayaToUnicode } from 'sinhala-unicode-coverter'

// The library puts a stray zero-width joiner before the virama in rakaaraya; remove it.
export const fmToUnicode = (s) => (s ? fmAbayaToUnicode(s).replace(/\u200D\u0DCA/g, '\u0DCA') : '')
