import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { readJson, repoRoot, verifyPackedDependencies, type PackageManifest } from './manifest-utils'
import { inspectGraph, verifyManifest, sdk, routes } from './sdk-graph'
import { importEntries, verifyTarballConsumerTypes, verifyTarballConsumerRuntime } from './tarball-consumer'

const require = createRequire(import.meta.url)
const cli = path.join(path.dirname(require.resolve('jiti/package.json')), 'lib/jiti-cli.mjs')
const root = fs.mkdtempSync(path.join(tmpdir(), 'popbill-release-fixtures-'))
const packages = path.join(root, 'node_modules')
const sdkDir = path.join(packages, sdk)
const archives = path.join(root, 'archives')

beforeAll(() => {
  if (!fs.existsSync(path.join(repoRoot, 'packages/popbill/dist/closedown/check-business-status.mjs')))
    execFileSync('pnpm', ['build'], { cwd: repoRoot })
  fs.mkdirSync(archives)
  execFileSync('pnpm', ['-r', '--filter', './packages/*', 'pack', '--silent', '--pack-destination', archives], { cwd: repoRoot })
  for (const [index, archive] of fs.readdirSync(archives).entries()) {
    const source = path.join(root, 'source-' + index)
    fs.mkdirSync(source)
    execFileSync('tar', ['-xzf', path.join(archives, archive), '-C', source, '--strip-components=1'])
    const { name } = readJson<PackageManifest>(path.join(source, 'package.json'))
    fs.mkdirSync(path.dirname(path.join(packages, name)), { recursive: true })
    fs.renameSync(source, path.join(packages, name))
    fs.renameSync(path.join(archives, archive), path.join(archives, 'fixture-' + index + '.tgz'))
  }
}, 60000)
afterAll(() => fs.rmSync(root, { recursive: true, force: true }))

function withEdit(file: string, content: string, check: () => void) {
  const prev = fs.readFileSync(file)
  try {
    fs.writeFileSync(file, content)
    check()
  } finally {
    fs.writeFileSync(file, prev)
  }
}

test('discovers the six packed products by manifest and verifies every condition', () => {
  const result = spawnSync(process.execPath, [cli, path.join(repoRoot, 'scripts/release/verify-tarballs.ts'), archives], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 115000,
  })
  if (result.status !== 0) throw new Error(result.stderr + result.stdout.slice(-700), { cause: result.error })
  expect(result.stdout).toContain('check:packages passed (packages=6,')
  expect(result.stdout).toContain('314 ESM paths, 298 shared functions')
  expect(result.stdout).toContain('README examples passed (repository and packed SDK)')
  expect(result.stdout).toMatch(/Node checkBusinessStatus .*popbill[/\\\\]dist[/\\\\]closedown[/\\\\]check-business-status\.mjs/)
  expect(result.stdout).toMatch(/Node checkBusinessStatusService .*popbill[/\\\\]dist[/\\\\]closedown[/\\\\]index\.mjs/)
}, 120000)

test.each(['workspace:*', 'link:local', 'file:local.tgz', '0.0.0-mismatch'])('rejects an unpublishable internal dependency %s', (specifier) => {
  const runtime = readJson<PackageManifest>(path.join(packages, sdk + '-runtime/package.json'))
  const spec = readJson<PackageManifest>(path.join(packages, sdk + '-spec/package.json'))
  const manifests = new Map([
    [runtime.name, { ...runtime, dependencies: { ...runtime.dependencies, [spec.name]: specifier } }],
    [spec.name, spec],
  ])
  expect(() => verifyPackedDependencies(manifests)).toThrow(`${spec.name}@${specifier}`)
})

test('fails on missing, hidden, or redirected public paths', () => {
  const manifest = readJson<PackageManifest>(path.join(sdkDir, 'package.json'))
  const entries = manifest.exports as Record<string, unknown>
  expect(routes).toHaveLength(314)
  for (const mutation of [
    { ...entries, './private': './dist/private.mjs' },
    { ...entries, './message': entries['./fax'] },
    Object.fromEntries(Object.entries(entries).slice(1)),
  ]) {
    expect(() => verifyManifest({ ...manifest, exports: mutation })).toThrow(/SDK/)
  }
})
test('detects an unrelated operation even if a bundler could discard the import', () => {
  const file = path.join(sdkDir, 'dist/closedown/check-business-status.mjs')
  withEdit(file, "import '../message/send-short-message.mjs'\n" + fs.readFileSync(file, 'utf8'), () => {
    expect(() => inspectGraph(root)).toThrow('Unrelated service or operation')
  })
})
test('rejects an operation that cannot be attributed to its own implementation', () => {
  const file = path.join(sdkDir, 'dist/closedown/check-business-status.mjs.map')
  withEdit(file, JSON.stringify({ sources: [] }), () => {
    expect(() => inspectGraph(root)).toThrow('Missing operation source for ./closedown/check-business-status')
  })
})
test('detects missing public declarations and any escaping through a real method', () => {
  const file = path.join(sdkDir, 'dist/closedown/check-business-status.d.mts')
  const missing = file + '.missing'
  fs.renameSync(file, missing)
  try {
    expect(() => verifyTarballConsumerTypes(root, true)).toThrow(/Command failed/)
  } finally {
    fs.renameSync(missing, file)
  }
  withEdit(file, 'export declare function checkBusinessStatus(client:any, input:any, options?:any): Promise<any>', () => {
    expect(() => verifyTarballConsumerTypes(root, true)).toThrow(/Command failed/)
  })
}, 30000)

test('checks CommonJS errors in its own process before any sibling has loaded', async () => {
  const file = path.join(packages, sdk + '-compat/dist/errors.cjs')
  const previous = fs.readFileSync(file)
  try {
    fs.writeFileSync(file, 'throw new Error("isolated CJS entry is broken")')
    await expect(importEntries(root, [{ id: sdk + '-compat/errors', cjs: true }])).rejects.toThrow('Failed require')
  } finally {
    fs.writeFileSync(file, previous)
  }
})
test('checks the actual webhook runtime export against the declared contract', () => {
  const file = path.join(sdkDir, 'dist/webhook/index.mjs')
  withEdit(file, 'export {}', () => {
    expect(() => verifyTarballConsumerRuntime(root)).toThrow(/Command failed/)
  })
})
