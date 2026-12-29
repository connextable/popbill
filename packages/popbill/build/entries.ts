import fs from 'node:fs'
import path from 'node:path'

export function slug(name: string) {
  for (const acronym of ['URL', 'PDF', 'SMS', 'FAX', 'XML', 'NTS', 'API', 'OID', 'ID']) {
    name = name.replaceAll(acronym, acronym.charAt(0) + acronym.slice(1).toLowerCase())
  }
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replaceAll('_', '-')
    .toLowerCase()
}

export function inventory(root: string, partial = false) {
  const src = path.join(root, 'src')
  const services = path.join(src, 'services')
  const entry: Record<string, string> = {}
  const exports: Record<string, { types: string; import: string } | string> = {}
  const add = (key: string, source: string) => {
    const name = key === '.' ? 'index' : key.slice(2) + (source.endsWith('/index.ts') || source.endsWith('/functions.ts') ? '/index' : '')
    if (Object.hasOwn(exports, key)) throw new Error('Duplicate SDK entry ' + key)
    entry[name] = source
    exports[key] = { types: './dist/' + name + '.d.mts', import: './dist/' + name + '.mjs' }
  }
  add('.', partial ? 'src/core/index.ts' : 'src/index.ts')
  add('./webhook', 'src/webhook/index.ts')
  add('./error-codes', 'src/error-codes/index.ts')
  const rows = []
  for (const service of fs.readdirSync(services).sort()) {
    const base = 'src/services/' + service
    const listing = fs.readFileSync(path.join(root, base, 'methods.ts'), 'utf8')
    const members = [...listing.matchAll(/(?:^|[\s,\[])'([\w]+)'/gm)].map((m) => m[1]!)
    if (!members.length) throw new Error('No SDK members in ' + service)
    const implemented = members.filter((name) => !partial || fs.existsSync(path.join(root, base, 'operations', slug(name) + '.ts')))
    if (!implemented.length) continue
    add('./' + service, base + (partial ? '/functions.ts' : '/index.ts'))
    for (const method of implemented) {
      const file = slug(method)
      add('./' + service + '/' + file, base + '/operations/' + file + '.ts')
      rows.push({ service, method, slug: file })
    }
  }
  exports['./package.json'] = './package.json'
  return { entry, exports, rows }
}

export function barrel(methods: readonly string[]) {
  return [...methods.map((name) => 'export { ' + name + " } from './operations/" + slug(name) + "'"), "export * from './types'", ''].join('\n')
}
