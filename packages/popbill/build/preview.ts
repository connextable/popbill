import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { build } from 'tsdown'
import { inventory, barrel } from './entries'

const root = process.cwd()
const { entry, exports: paths, rows } = inventory(root, true)
for (const service of new Set(rows.map((r) => r.service))) {
  const text = barrel(rows.filter((r) => r.service === service).map((r) => r.method))
  if (fs.readFileSync('src/services/' + service + '/functions.ts', 'utf8') !== text) throw new Error('Missing service exports: ' + service)
}
const dir = path.join(root, 'node_modules/.cache/preview')
const name = '@connextable/popbill'
const sdk = path.join(dir, 'node_modules', name)
const require = createRequire(import.meta.url)
async function preview() {
  fs.rmSync(dir, { force: true, recursive: true })
  fs.mkdirSync(sdk, { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'preview-consumer', type: 'module' }))
  for (const kind of ['runtime', 'utils', 'spec']) {
    const id = name + '-' + kind
    const manifest = require.resolve(id + '/package.json')
    const dest = path.join(dir, 'node_modules', id)
    fs.mkdirSync(dest, { recursive: true })
    fs.copyFileSync(manifest, path.join(dest, 'package.json'))
    fs.cpSync(path.join(path.dirname(manifest), 'dist'), path.join(dest, 'dist'), { recursive: true })
  }
  fs.writeFileSync(path.join(sdk, 'package.json'), JSON.stringify({ name, type: 'module', sideEffects: false, exports: paths }))
  await build({
    config: false,
    entry,
    format: ['esm'],
    dts: { tsconfig: 'tsconfig.lib.json' },
    outDir: path.join(sdk, 'dist'),
    exports: false,
    logLevel: 'warn',
  })
}
void preview().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
