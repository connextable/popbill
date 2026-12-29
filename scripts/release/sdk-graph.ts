import { isBuiltin } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { deepStrictEqual } from 'node:assert'
import * as ts from '@typescript/typescript6'
import { contracts } from '../docs/operation-contract'
import { assertCondition, readJson, repoRoot, type PackageManifest } from './manifest-utils'

export const sdk = '@connextable/popbill'
export const services = [...new Set(contracts.map((r) => r.service))]
export const routes = ['.', './webhook', './error-codes', ...services.map((d) => './' + d), ...contracts.map((c) => './' + c.service + '/' + c.slug)]
export const specifier = (key: string) => sdk + key.slice(1)
export const isolatedNames = [sdk, sdk + '-runtime', sdk + '-spec', sdk + '-utils']
export function verifyManifest(manifest: PackageManifest) {
  const expected = readJson<PackageManifest>(path.join(repoRoot, 'packages/popbill/package.json'))
  assertCondition(manifest.name === sdk && manifest.exports !== null && typeof manifest.exports === 'object', 'Missing SDK export map')
  deepStrictEqual(Object.keys(manifest.exports).sort(), [...routes, './package.json'].sort(), 'Unexpected SDK paths')
  deepStrictEqual(manifest.exports, expected.exports, 'SDK export conditions differ from the source manifest')
  deepStrictEqual(Object.keys(manifest.dependencies ?? {}).sort(), isolatedNames.slice(1).sort(), 'Unexpected SDK dependencies')
}

type Conditional = string | { import: string; types: string }
function getTarget(manifest: PackageManifest, subpath: string) {
  const value = (manifest.exports as Record<string, Conditional>)[subpath]
  assertCondition(value !== undefined, manifest.name + ' has no export ' + subpath)
  return typeof value === 'string' ? value : value.import
}

export function inside(root: string, file: string) {
  const rel = path.relative(root, file)
  return !!rel && !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep)
}

export function inspectGraph(cwd: string) {
  const modules = path.join(cwd, 'node_modules')
  const manifests = new Map(isolatedNames.map((name) => [name, readJson<PackageManifest>(path.join(modules, name, 'package.json'))]))
  const manifest = manifests.get(sdk)!
  verifyManifest(manifest)
  const files = new Map<string, { imports: string[]; source: string }>()
  const resolve = (name: string) => {
    const id = name.split('/').slice(0, 2).join('/')
    const pkg = manifests.get(id)
    assertCondition(pkg !== undefined, 'Non-isolated import ' + name)
    return path.resolve(modules, id, getTarget(pkg, '.' + name.slice(id.length)))
  }
  function visit(file: string) {
    if (isBuiltin(file) || files.has(file)) return
    assertCondition(inside(modules, fs.realpathSync(file)), 'Entry escapes consumer ' + file)
    const text = fs.readFileSync(file, 'utf8')
    const imports: string[] = []
    const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
    function walk(node: ts.Node) {
      let arg: ts.Expression | undefined
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) arg = node.moduleSpecifier
      if (
        ts.isCallExpression(node) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
      ) {
        arg = node.arguments[0]
        assertCondition(arg !== undefined && ts.isStringLiteral(arg), 'Unresolvable dependency in ' + file)
      }
      if (arg && ts.isStringLiteral(arg)) {
        const value = arg.text
        if (value.startsWith('.')) {
          const dependency = path.resolve(path.dirname(file), value)
          const owner = path.relative(modules, file).split(path.sep).slice(0, 2).join('/')
          assertCondition(inside(path.join(modules, owner), dependency), 'Cross-package relative import in ' + file)
          imports.push(dependency)
        } else imports.push(isBuiltin(value) ? value : resolve(value))
      }
      ts.forEachChild(node, walk)
    }
    walk(ast)
    const map = file + '.map'
    const source = fs.existsSync(map) ? readJson<{ sources: string[] }>(map).sources.join('\n') : text
    files.set(file, { imports, source })
    for (const dependency of imports) visit(dependency)
  }
  function closure(key: string) {
    const seen = new Set<string>()
    function add(file: string) {
      if (seen.has(file)) return
      seen.add(file)
      for (const dependency of files.get(file)?.imports ?? []) add(dependency)
    }
    add(resolve(specifier(key)))
    return seen
  }
  function assertModules(key: string, loaded: Iterable<string>) {
    const entries = [...loaded]
    const id = key.split('/')[1]
    const all = entries.map((f) => f.replaceAll('\\', '/') + '\n' + (files.get(f)?.source ?? '')).join('\n')
    const owners = [...all.matchAll(/src\/services\/([\w-]+)\/(?:operations\/([\w-]+)\.ts)?/g)]
    const name = key.split('/')[2]
    assertCondition(!all.includes('popbill-compat'), 'Compat included in ' + key)
    const catalog = entries.filter((f) => /[/\\]error-codes-[^/\\]+\.mjs$/.test(f))
    assertCondition(catalog.length === (id === 'error-codes' ? 1 : 0), 'Wrong number of error catalogs for ' + key)
    const readsFiles = entries.some((f) => /^(?:node:)?fs(?:\/|$)/.test(f))
    if (name && readsFiles)
      assertCondition(
        /-from-paths?$/.test(name) ||
          key === './message/send-image-message' ||
          (id === 'kakao' && /^send-(?:identical-)?friend-image-messages?$/.test(name)),
        'Unexpected file access in ' + key
      )
    if (name) {
      assertCondition(
        owners.some(([, service, operation]) => service === id && operation === name),
        'Missing operation source for ' + key
      )
    }
    if (id === 'webhook') {
      assertCondition(
        !/token-provider|request-client|\/auth\.mjs|\/execute-|services\/[^/]+\/operations\//.test(all),
        'Outbound runtime loaded by webhook'
      )
    } else if (id !== 'multi') {
      for (const [, service, operation] of owners) {
        assertCondition(
          service === id && (!operation || !name || operation === name),
          'Unrelated service or operation in ' + key + ': ' + service + '/' + operation
        )
      }
    }
    if (
      key === '.' ||
      key === './webhook' ||
      key === './error-codes' ||
      key === './closedown/check-business-status' ||
      key === './tax-invoice/get-invoice-info' ||
      key === './tax-invoice/issue-invoice-immediately' ||
      key === './message/send-short-message'
    ) {
      assertCondition(
        !/(?:node:|^|\n)fs(?:\/|\n|$)|multipart|read-file|send-image-message|\/upload\.ts/i.test(all),
        'File handling leaked into ' + key
      )
    }
    if (key === '.') assertCondition(!/request-client|token-provider|\/execute-/.test(all), 'Eager runtime in root')
  }
  for (const key of routes) visit(resolve(specifier(key)))
  for (const key of routes) assertModules(key, closure(key))
  return { closure, assertModules, files }
}
export type Graph = ReturnType<typeof inspectGraph>
