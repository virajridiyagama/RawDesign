import assert from 'node:assert/strict'
import { test } from 'node:test'
import mongoose from 'mongoose'
import { Doc, Upload } from '../server/models.js'
import { open, pack, unpack } from '../server/pack.js'

const { BSON } = mongoose.mongo
// What the database gives back for a document, without a database.
const stored = (Model, doc) => Model.hydrate(BSON.deserialize(BSON.serialize(new Model(doc).toObject())))

test('saved work is packed small and comes back the same', async () => {
  const data = { text: 'ප්‍රශ්නය '.repeat(500), assets: { a: 'data:image/jpeg;base64,' + Buffer.from(Array.from({ length: 30000 }, (_, i) => (i * 7919 + i * i) % 251)).toString('base64') }, none: null }
  const owner = new mongoose.Types.ObjectId()
  const packed = await pack(data)
  assert.ok(packed.length < JSON.stringify(data).length * 0.8, `${packed.length}`)
  const doc = stored(Doc, { owner, type: 'paper', title: 'x', data: packed })
  const out = JSON.parse(JSON.stringify(await open(doc)))
  assert.deepEqual(out.data, data); assert.equal(out.title, 'x')
  assert.equal(await unpack(stored(Upload, { owner, url: await pack('data:abc') }).url), 'data:abc')
})

test('work saved before packing is still read', async () => {
  const owner = new mongoose.Types.ObjectId()
  assert.deepEqual((await open(stored(Doc, { owner, type: 'design', data: { a: [1, { b: 'අ' }] } }))).data, { a: [1, { b: 'අ' }] })
  assert.equal(await unpack('data:abc'), 'data:abc')
  assert.deepEqual(await unpack({}), {})
})
