import { uid } from '../../../shared/paper.js'
import { FIGURES } from './figures.js'

// Small helpers for the sample questions of the A/L papers.
export const point = (text, ans, marks, more) => ({ id: uid(), text, ans, marks, lines: 0, subs: [], ...more })
export const ask = (text, marks, parts, more) => ({ id: uid(), text, marks, parts, ...more })
export const solve = (text, ans, more) => ({ id: uid(), text, ans, marks: '25', lines: 14, ...more })
export const choose = (text, options, correct) => ({ id: uid(), text, options, correct })
export const group = (text, subs) => point(text, '', '', { subs })
export const figure = (asset, w = 38) => ({ image: { asset, w } })
export const figuresOf = (sections) => Object.fromEntries(sections.flatMap((s) => s.questions).filter((q) => q.image).map((q) => [q.image.asset, { ...FIGURES[q.image.asset] }]))
