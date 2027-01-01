import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// pdf.js passes over the real text that a PDF keeps beside its drawn letters (ActualText).
// Sinhala cannot be read without it, so the reader is taught to hand it over. The version is pinned for this.
const patches = [
  ['tag: args[0] instanceof Name ? args[0].name : null\n              });\n            }\n            break;\n          case OPS.endMarkedContent', 'tag: args[0] instanceof Name ? args[0].name : null,\n                actual: args[1] instanceof Dict && typeof args[1].get("ActualText") === "string" ? stringToPDFString(args[1].get("ActualText")) : null\n              });\n            }\n            break;\n          case OPS.endMarkedContent'],
]
export const realText = () => ({
  name: 'pdf-real-text',
  transform(code, id) {
    if (!/pdf\.worker\.mjs/.test(id)) return null
    let out = code.replace(/\r\n/g, '\n')
    for (const [from, to] of patches) { if (out.split(from).length !== 2) this.error('pdf.js changed: see client/vite.config.js'); out = out.replace(from, () => to) }
    return { code: out, map: null }
  },
})

export default defineConfig({
  plugins: [react()],
  worker: { format: 'es', plugins: () => [realText()] },
  server: { proxy: { '/api': 'http://localhost:4000' }, fs: { allow: ['..'] } },
})
