// Keeps the database small: old pictures in teachers' libraries are removed, when the
// owner has switched that on in the admin panel. Saved papers and designs hold their
// own copies of the pictures they use, so they are not touched.
import { Setting, Upload } from './models.js'

const DAY = 86400000
export const NOTICE_DAYS = 7 // teachers are told this long before the first removal

export async function cleanUploads(now = Date.now()) {
  const s = await Setting.findById('site')
  const days = s?.uploadDays
  if (!Number.isInteger(days) || days < 7) return 0
  if (!s.uploadSince || now - new Date(s.uploadSince) < NOTICE_DAYS * DAY) return 0
  return (await Upload.deleteMany({ createdAt: { $lt: new Date(now - days * DAY) } })).deletedCount
}
