import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inflateRawSync } from 'node:zlib'
import { STARTERS } from '../client/src/paper/starters.js'
import { paperToDocx } from '../server/docx.js'
import { fitIn, pickPages, sheetSize, sides } from '../shared/sheets.js'

test('page numbers typed by hand', () => {
  assert.deepEqual(pickPages('', 3), [1, 2, 3])
  assert.deepEqual(pickPages('1-3, 5', 9), [1, 2, 3, 5])
  assert.deepEqual(pickPages('4–2 2', 9), [2, 3, 4])
  assert.deepEqual(pickPages('20', 4), [])
  assert.deepEqual(pickPages('1-999999999', 2), [1, 2])
})

test('two on a side, and a booklet that reads in order when folded', () => {
  assert.deepEqual(sides([1, 2, 3], 'one'), [[1], [2], [3]])
  assert.deepEqual(sides([1, 2, 3], 'two'), [[1, 2], [3, 0]])
  assert.deepEqual(sides([1, 2, 3, 4], 'booklet'), [[4, 1], [2, 3]])
  assert.deepEqual(sides([1, 2, 3, 4, 5, 6], 'booklet'), [[0, 1], [2, 0], [6, 3], [4, 5]])
  assert.deepEqual(sides([], 'booklet'), [])
  assert.deepEqual(sheetSize('A3', 'booklet'), [420, 297])
  assert.deepEqual(fitIn(100, 100, 200, 300), { s: 2, x: 0, y: 50 })
})

// Reads one file out of a zip by its entry in the list at the end.
function unzip(zip, name) {
  for (let at = zip.indexOf('PK\x01\x02', 0, 'latin1'); at >= 0; at = zip.indexOf('PK\x01\x02', at + 4, 'latin1')) {
    const long = zip.readUInt16LE(at + 28)
    if (zip.toString('utf8', at + 46, at + 46 + long) !== name) continue
    const head = zip.readUInt32LE(at + 42)
    const from = head + 30 + zip.readUInt16LE(head + 26) + zip.readUInt16LE(head + 28)
    const data = zip.subarray(from, from + zip.readUInt32LE(at + 20))
    return (zip.readUInt16LE(at + 10) ? inflateRawSync(data) : data).toString()
  }
}

test('Word files are made in the chosen size, and A4 when it is not known', async () => {
  const paper = STARTERS.find((s) => s.key === 'term2').make('si')
  const page = async (size) => unzip(await paperToDocx(paper, false, size), 'word/document.xml').match(/<w:pgSz[^>]*>/)[0]
  assert.match(await page('A5'), /w:w="8391" w:h="11906"/)
  assert.match(await page('Legal'), /w:w="12240" w:h="20160"/)
  assert.match(await page('constructor'), /w:w="11906" w:h="16838"/)
})
