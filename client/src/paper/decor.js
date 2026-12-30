// Little drawings to put on a paper, grouped by what they suit. Strokes on a 24 x 24 grid.
import { tr } from '../i18n.js'
import { ICONS } from '../studio/shapes.jsx'

export const DECOR = {
  ...ICONS,
  star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5 7.300 14 2.500 9.400l6.600-.9z',
  heart: 'M12 20S3 14.500 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 14.500 12 20 12 20z',
  apple: 'M12 8c-3-2.500-8-1.500-8 4s4 9 6 9c1 0 1.300-.7 2-.7s1 .7 2 .7c2 0 6-3.500 6-9s-5-6.500-8-4zM12 8c0-3 1.500-5 4-5',
  smile: 'M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 1 0 0-19zM8 14c2 3 6 3 8 0M9 9v.5M15 9v.5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  drop: 'M12 3s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z',
  magnet: 'M5 3h4v9a3 3 0 0 0 6 0V3h4v9a7 7 0 0 1-14 0zM5 7h4M15 7h4',
  dna: 'M7 2c0 6 10 8 10 14s-10 4-10 6M17 2c0 6-10 8-10 14s10 4 10 6M8.500 5h7M8.500 19h7M10 12h4',
  computer: 'M3 4h18v12H3zM9 20h6M12 16v4',
  triangle: 'M12 3L22 20H2z',
  compass: 'M12 3v3M10.500 7L6 21M13.500 7L18 21M8 15q4 3 8 0M12 5a1.500 1.500 0 1 0 .1 0',
  plusminus: 'M4 7h7M7.500 3.500v7M13 7h7M4 17h7M13.500 14l6 6M19.500 14l-6 6',
  temple: 'M3 21h18M5 21v-9M19 21v-9M3 12l9-8 9 8M10 21v-6h4v6',
  scales: 'M12 3v18M7 21h10M4 7h16M4 7l-2.500 6a3 3 0 0 0 5 0zM20 7l-2.500 6a3 3 0 0 0 5 0z',
  tree: 'M12 22v-6M12 2L6 10h3l-4 6h14l-4-6h3z',
  bird: 'M3 8q5-4 9 2 4-6 9-2-5 0-9 8-4-8-9-8z',
  flag: 'M5 22V3M5 4h13l-3 4 3 4H5',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
}
export const DECOR_GROUPS = [
  [tr('ගණිතය'), ['calc', 'ruler', 'compass', 'triangle', 'plusminus']],
  [tr('විද්‍යාව'), ['flask', 'atom', 'dna', 'magnet', 'bolt', 'bulb', 'drop', 'leaf', 'computer']],
  [tr('භාෂා සහ සමාජ'), ['book', 'pencil', 'globe', 'temple', 'scales', 'flag', 'music']],
  [tr('ළමා'), ['star', 'heart', 'apple', 'smile', 'sun', 'tree', 'bird']],
  [tr('වෙනත්'), ['trophy', 'cap', 'clock', 'calendar', 'phone', 'pin', 'bell', 'check', 'cross', 'user']],
]
export const STICKER_WORDS = [['සුබ පැතුම්!', 'Good luck!'], ['හොඳින් හිතලා ලියන්න', 'Think, then write'], ['දිනුම් ඔබටයි!', 'You can do it!'], ['ලකුණු: .........', 'Marks: .........'], ['ගුරු අත්සන: ............', 'Teacher: ............']]
