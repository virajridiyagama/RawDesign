import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WORDS, soundOf, suggest } from '../shared/suggest.js'

test('suggests Sinhala words for Singlish', () => {
  assert.equal(suggest('amma')[0], 'අම්මා')
  assert.equal(suggest('vibagaya')[0], 'විභාගය')
  assert.equal(suggest('paasal')[0], 'පාසල්')
  assert.equal(suggest('pilithuru')[0], 'පිළිතුරු')
  assert.equal(suggest('amma').at(-1), 'amma', 'the English word can still be kept')
  assert.ok(suggest('guru').includes('ගුරුතුමා'), 'longer words are offered')
  assert.equal(suggest('paas', { පාසල්: 3 })[1], 'පාසල්', 'picked words come first')
  assert.deepEqual(suggest('12'), [])
  assert.deepEqual(WORDS.filter((w) => !soundOf(w) || /[A-Za-z]/.test(w)), [])
})
