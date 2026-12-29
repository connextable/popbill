import { execFileSync } from 'node:child_process'
import { isBuiltin } from 'node:module'
import { gzipSync } from 'node:zlib'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build, version as esbuildVersion } from 'esbuild'
import { rolldown, VERSION as rolldownVersion } from 'rolldown'
import { assertCondition, repoRoot, readJson } from './manifest-utils'
import { sdk, specifier, type Graph } from './sdk-graph'
import { runtimeNode } from './tarball-consumer'

const operations = [
  ['checkBusinessStatus', './closedown/check-business-status', 30000],
  ['getInvoiceInfo', './tax-invoice/get-invoice-info', 40000],
  ['issueInvoiceImmediately', './tax-invoice/issue-invoice-immediately', 50000],
  ['sendShortMessage', './message/send-short-message', 35000],
] as const
type Tool = 'esbuild' | 'rolldown'
type Limits = Record<string, Record<Tool, number>>
type Chunk = { name: string; code: Uint8Array; imports: string[]; dynamic: string[]; modules: Map<string, number> }
const fixture = (name: string) => path.join(repoRoot, 'scripts/release/fixtures/popbill-' + name + '.json')
const previous = readJson<{ sizes: Limits; inputs: Record<string, string> }>(fixture('2.2.1'))
const drivers = [
  { name: 'client', key: '.', code: previous.inputs['client']! },
  { name: 'webhook', key: './webhook', code: previous.inputs['webhook']!, goal: 30000 },
  { name: 'catalog', key: './error-codes', code: 'export { getErrorDefinition } from "@connextable/popbill/error-codes"' },
  ...operations.flatMap(([name, key, goal]) =>
    [true, false].map((single) => ({
      name: single ? name : name + 'Service',
      key,
      goal,
      code:
        'import {createPopbillClient} from "' +
        sdk +
        '"; import {' +
        name +
        '} from "' +
        specifier(single ? key : key.slice(0, key.lastIndexOf('/'))) +
        '"; export const run=(cfg,input)=>' +
        name +
        '(createPopbillClient(cfg),input)',
    }))
  ),
  {
    name: 'multi',
    key: './multi',
    code:
      'import {createPopbillClient} from "' +
      sdk +
      '"; ' +
      operations.map(([fn, key]) => 'import {' + fn + '} from "' + specifier(key) + '";').join('') +
      'export const run=(cfg,inputs)=>{const c=createPopbillClient(cfg);return Promise.all([' +
      operations.map(([fn], i) => fn + '(c,inputs[' + i + '])').join(',') +
      '])}',
  },
]
const traceLoader = `import {writeSync} from 'node:fs'
export async function load(url,context,next){
 const result=await next(url,context)
 writeSync(1,url+'\\n')
 return result
}`
function trace(cwd: string, driver: (typeof drivers)[number], graph: Graph) {
  // Node evaluates a service barrel as a whole. Bundle checks still require the named import to tree-shake.
  const entry = driver.name.endsWith('Service') ? driver.key.slice(0, driver.key.lastIndexOf('/')) : driver.key
  const imports = entry === './multi' ? operations.map(([, key]) => key) : [entry]
  const code = `
 import * as modules from 'node:module'
 import {writeSync} from 'node:fs'
 if (typeof modules.registerHooks === 'function') {
   modules.registerHooks({load(url,context,next) {
     const result=next(url,context)
     writeSync(1,url+'\\n')
     return result
   }})
 } else {
   modules.register('data:text/javascript,'+encodeURIComponent(${JSON.stringify(traceLoader)}))
 }
 const start=performance.now()
 for(const id of ${JSON.stringify(imports.map(specifier))})await import(id)
 console.log(performance.now()-start)
 `
  const lines = execFileSync(runtimeNode, ['--input-type=module', '--eval', code], { cwd, env: {}, timeout: 15000, encoding: 'utf8' })
    .trim()
    .split(/\r?\n/)
  const ms = Number(lines.pop())
  const loaded = lines.map((id) => (id.startsWith('file:') ? fileURLToPath(id) : id))
  const allowed = new Set(imports.flatMap((k) => [...graph.closure(k)]))
  for (const file of loaded) assertCondition(isBuiltin(file) || allowed.has(file), 'Unexpected load ' + file)
  assertCondition(loaded.some((f) => graph.files.has(f)) && Number.isFinite(ms), 'Empty trace ' + driver.name)
  graph.assertModules(entry, loaded)
  console.log(
    'Node',
    driver.name,
    ms.toFixed(2) + 'ms',
    loaded.length,
    'modules',
    loaded.map((f) => (isBuiltin(f) ? f : path.relative(path.join(cwd, 'node_modules/@connextable'), f))).join(' ')
  )
}

async function esbuild(cwd: string, code: string): Promise<Chunk[]> {
  const data = await build({
    absWorkingDir: cwd,
    stdin: { contents: code, resolveDir: cwd, sourcefile: 'driver.mjs' },
    bundle: true,
    write: false,
    outdir: 'output',
    splitting: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    charset: 'utf8',
    minify: true,
    metafile: true,
  })
  return data.outputFiles.map((file) => {
    const meta = data.metafile.outputs[path.relative(cwd, file.path).replaceAll('\\', '/')]!
    const chunk: Chunk = { name: path.basename(file.path), code: file.contents, imports: [], dynamic: [], modules: new Map() }
    for (const item of meta.imports) {
      if (item.external) assertCondition(isBuiltin(item.path), 'External ' + item.path)
      else (item.kind === 'dynamic-import' ? chunk.dynamic : chunk.imports).push(path.basename(item.path))
    }
    for (const [id, info] of Object.entries(meta.inputs))
      if (info.bytesInOutput > 0 && id !== 'driver.mjs') chunk.modules.set(path.resolve(cwd, id), info.bytesInOutput)
    return chunk
  })
}
async function roll(cwd: string, code: string): Promise<Chunk[]> {
  const input = path.join(cwd, 'driver.mjs')
  const bundle = await rolldown({
    input,
    cwd,
    platform: 'node',
    transform: { target: 'node20' },
    plugins: [
      {
        name: 'consumer',
        resolveId(id) {
          return id === input ? id : null
        },
        load(id) {
          return id === input ? code : null
        },
      },
    ],
  })
  try {
    const data = await bundle.generate({ format: 'esm', minify: true })
    return data.output.map((file) => {
      assertCondition(file.type === 'chunk', 'Unexpected bundle asset ' + file.fileName)
      const chunk: Chunk = {
        name: file.fileName,
        code: Buffer.from(file.code),
        imports: file.imports.filter((i) => !isBuiltin(i)),
        dynamic: file.dynamicImports.filter((i) => !isBuiltin(i)),
        modules: new Map(),
      }
      for (const [id, info] of Object.entries(file.modules)) if (id !== input && info.renderedLength > 0) chunk.modules.set(id, info.renderedLength)
      return chunk
    })
  } finally {
    await bundle.close()
  }
}
function measure(chunks: Chunk[], graph: Graph, key: string) {
  const entry = chunks.find((c) => c.name === 'stdin.js' || c.name === 'driver.js')
  assertCondition(entry !== undefined, 'Missing driver output')
  const seen = new Set<Chunk>()
  const visit = (name: string) => {
    const item = chunks.find((c) => c.name === name)
    assertCondition(item !== undefined, 'Unbundled import ' + name)
    if (seen.has(item)) return
    seen.add(item)
    for (const dep of item.imports) visit(dep)
  }
  visit(entry.name)
  const total = () => [...seen].reduce((n, c) => n + c.code.byteLength, 0)
  const initial = total()
  for (const chunk of seen) for (const dep of chunk.dynamic) visit(dep)
  const rendered = new Map<string, number>()
  for (const chunk of seen)
    for (const [id, size] of chunk.modules) {
      assertCondition(graph.files.has(id), 'Bundle escaped the scanned graph: ' + id)
      assertCondition(!rendered.has(id), 'Repeated module ' + id)
      rendered.set(id, size)
    }
  assertCondition(rendered.size > 0, 'Empty bundle graph')
  graph.assertModules(key, rendered.keys())
  const js = Buffer.concat([...seen].map((c) => c.code)).toString()
  if (key === './message/send-short-message' || key === './tax-invoice/get-invoice-info' || key === './closedown/check-business-status')
    assertCondition(!/node:fs|multipart\/form-data|\/MMS/.test(js), 'Unexpected attachment in ' + key)
  return {
    bytes: total(),
    initial,
    lazy: total() - initial,
    gzip: [...seen].reduce((n, c) => n + gzipSync(c.code).byteLength, 0),
    modules: rendered.size,
    largest: [...rendered]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([file, n]) => path.basename(file) + '=' + n),
  }
}

export async function measureSDK(cwd: string, graph: Graph, limits: Limits) {
  assertCondition(esbuildVersion === '0.27.7' && rolldownVersion === '1.2.16', 'Bundle tool versions changed. Recheck both baselines.')
  const sizes: Limits = {}
  const failures: string[] = []
  const modules = path.join(cwd, 'node_modules')
  console.log(
    'Installed bytes (4 packages)',
    fs
      .readdirSync(modules, { recursive: true, withFileTypes: true })
      .filter((i) => i.isFile())
      .reduce((sum, i) => sum + fs.statSync(path.join(i.parentPath, i.name)).size, 0)
  )
  for (const driver of drivers) {
    trace(cwd, driver, graph)
    const result = (sizes[driver.name] = { esbuild: 0, rolldown: 0 })
    for (const tool of ['esbuild', 'rolldown'] as const) {
      const metrics = measure(await (tool === 'esbuild' ? esbuild : roll)(cwd, driver.code), graph, driver.key)
      result[tool] = metrics.bytes
      const name = driver.name.replace(/Service$/, '')
      const old = previous.sizes[name]?.[tool]
      const limit = limits[driver.name]?.[tool]
      const goal = 'goal' in driver ? driver.goal : undefined
      const label = tool + ' ' + driver.name
      if (!limit || metrics.bytes > limit * 1.05)
        failures.push(label + ' baseline ' + limit + ', measured ' + metrics.bytes + ' ' + metrics.largest.join(', '))
      if (old && metrics.bytes >= old) failures.push(label + ' did not improve over 2.2.1')
      if (goal && metrics.bytes > goal) failures.push(label + ' above ' + goal + ' ' + metrics.largest.join(', '))
      if (name !== driver.name && metrics.bytes > sizes[name]![tool] * 1.05) failures.push(label + ' service barrel overhead')
      console.log(label, JSON.stringify(metrics))
    }
  }
  assertCondition(!failures.length, failures.join('\n'))
  return sizes
}
export async function checkPerformance(cwd: string, graph: Graph) {
  return measureSDK(cwd, graph, readJson<Limits>(fixture('3.0.0')))
}
