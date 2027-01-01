import { tr } from './i18n.js'

export const getToken = () => { try { return localStorage.getItem('token') || '' } catch { return '' } }
export const setToken = (t) => { try { t ? localStorage.setItem('token', t) : localStorage.removeItem('token') } catch { /* private mode */ } }

export async function api(path, { method = 'GET', body, blob } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: { Authorization: 'Bearer ' + getToken(), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  }).catch(() => { throw Object.assign(new Error(tr('Internet එක නැහැ වගේ. ආවම ඉබේම ආයෙත් try කරනවා.')), { offline: true }) })
  if (!res.ok) {
    const e = new Error(tr((await res.json().catch(() => ({}))).error || 'Server එකට සම්බන්ධ විය නොහැක.'))
    e.status = res.status
    throw e
  }
  return blob ? res.blob() : res.json()
}

export function download(url, name) {
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}
