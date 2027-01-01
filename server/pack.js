// Saved work is kept compressed: text shrinks to a fraction, and pictures lose the third that base64 adds.
// What was saved before this is plain and is read as it is.
import { promisify } from 'node:util'
import zlib from 'node:zlib'

const gzip = promisify(zlib.gzip)
const gunzip = promisify(zlib.gunzip)
const MOST = 60e6 // far more than can be sent in, so a damaged file cannot fill the memory

export const pack = (value) => gzip(Buffer.from(JSON.stringify(value)))
export async function unpack(value) {
  const bytes = Buffer.isBuffer(value) ? value : value instanceof Uint8Array ? Buffer.from(value) : value?._bsontype === 'Binary' ? Buffer.from(value.buffer).subarray(0, value.position) : null
  return bytes ? JSON.parse(await gunzip(bytes, { maxOutputLength: MOST })) : value
}
// A mongoose document as it is sent out, with its packed field opened.
export async function open(doc, field = 'data') {
  return { ...(doc.toObject ? doc.toObject() : doc), [field]: await unpack(doc[field]) }
}
