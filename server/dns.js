// Some home networks cannot look up MongoDB Atlas addresses. Only when the normal
// lookup fails, this asks public DNS servers instead.
import dns from 'node:dns'

export function usePublicDns() {
  dns.setServers(['8.8.8.8', '1.1.1.1'])
  const system = dns.lookup
  dns.lookup = (host, options, cb) => {
    if (typeof options === 'function') { cb = options; options = {} }
    if (!String(host).endsWith('.mongodb.net')) return system(host, options, cb)
    dns.resolve4(host, (e, ips) => (e ? system(host, options, cb) : options?.all ? cb(null, ips.map((address) => ({ address, family: 4 }))) : cb(null, ips[0], 4)))
  }
}
