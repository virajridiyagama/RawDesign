import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { PHOTOS, photoUrl } from '../client/src/studio/photos.js'

const at = (f) => new URL('../client/' + f, import.meta.url)
test('every ready-made photo has its file, its source, and stays small', () => {
  const sources = fs.readFileSync(at('public/photos/SOURCES.md'), 'utf8')
  for (const name of Object.keys(PHOTOS)) {
    assert.ok(fs.statSync(at('public' + photoUrl(name))).size < 220 * 1024, name)
    assert.ok(sources.includes('`' + name + '.webp`'), name + ' has no source')
  }
  assert.equal(photoUrl('sir'), undefined)
})
test('the photo designs use only pictures that exist', () => {
  const code = fs.readFileSync(at('src/studio/gallery3.js'), 'utf8')
  const used = [...code.matchAll(/(?:full|cut|polaroid)\(k, '(\w+)'|k\.P\('(\w+)'|edition\('(\w+)'/g)].map((m) => m[1] || m[2] || m[3])
  assert.ok(used.length > 40)
  for (const n of used) assert.ok(PHOTOS[n] || n === 'miss', n)
})
