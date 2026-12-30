// Pictures made by Google's Gemini image API. The key stays on this server.
const URL_ = 'https://generativelanguage.googleapis.com/v1beta/interactions'
export const RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9']

const RULES = `Rules for this picture:
- It is for school teaching material, so keep it suitable for children.
- If a reference picture shows a real person, keep their face, body, clothing and what they are doing unchanged.
- No logos, brands or government emblems.`

export function buildRequest({ prompt, image, ratio, noText, model }) {
  const text = [prompt, noText && 'Do not put any letters, words or numbers in the picture. Leave some calm empty space where a title can be added later.', RULES].filter(Boolean).join('\n\n')
  const input = [{ type: 'text', text }]
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(image || '')
  if (m) input.push({ type: 'image', mime_type: m[1], data: m[2] })
  return { model, input, response_format: { type: 'image', aspect_ratio: ratio, image_size: '1K' } }
}

export function readImage(body) {
  for (const step of Array.isArray(body?.steps) ? body.steps : []) {
    if (step?.type !== 'model_output') continue
    const found = (Array.isArray(step.content) ? step.content : []).find((c) => c?.type === 'image' && typeof c.data === 'string' && c.data)
    if (found) return `data:${/^image\/(png|jpeg|webp)$/.test(found.mime_type) ? found.mime_type : 'image/png'};base64,${found.data}`
  }
  return null
}

export function createImageMaker({ key, model = 'gemini-nano-banana-3', fetcher = fetch }) {
  if (!key) return null
  return async (job) => {
    const res = await fetcher(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': '2026-05-20' },
      body: JSON.stringify(buildRequest({ ...job, model })),
      signal: AbortSignal.timeout(120000),
    })
    const body = await res.json().catch(() => null)
    if (!res.ok) throw Object.assign(new Error(`Gemini ${res.status}: ${String(body?.error?.message || '').slice(0, 300)}`), { provider: res.status })
    return readImage(body)
  }
}
