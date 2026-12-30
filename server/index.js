import mongoose from 'mongoose'
import { createImageMaker } from './ai.js'
import { createApp } from './app.js'
import { cleanUploads } from './cleanup.js'
import { usePublicDns } from './dns.js'

const { MONGODB_URI, JWT_SECRET, PORT = 4000, FREE_LIMIT = 3, GEMINI_API_KEY, AI_IMAGE_MODEL, AI_FREE_LIMIT = 0, AI_PRO_LIMIT = 15 } = process.env
if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 24) {
  console.error('Set MONGODB_URI and a JWT_SECRET of at least 24 characters (see .env.example).')
  process.exit(1)
}
// No top-level await: some hosts load this file with require(), which cannot wait for it.
async function main() {
  try { await mongoose.connect(MONGODB_URI) } catch (e) {
    if (!/querySrv|ENOTFOUND|ECONNREFUSED/.test(e.message)) throw e
    usePublicDns()
    await mongoose.connect(MONGODB_URI)
  }
  createApp({
    jwtSecret: JWT_SECRET, freeLimit: Number(FREE_LIMIT), aiFree: Number(AI_FREE_LIMIT), aiPro: Number(AI_PRO_LIMIT),
    makeImage: createImageMaker({ key: GEMINI_API_KEY, model: AI_IMAGE_MODEL || undefined }),
  }).listen(PORT, () => console.log(`RawDesign on http://localhost:${PORT}`))
  const tidy = () => cleanUploads().then((n) => n && console.log(`Removed ${n} old library pictures.`), (e) => console.error('cleanup:', e.message))
  tidy(); setInterval(tidy, 6 * 3600000).unref()
}
main().catch((e) => { console.error(e.message); process.exit(1) })
