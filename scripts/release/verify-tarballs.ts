import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { inspectGraph, isolatedNames, sdk, inside } from './sdk-graph'
import { checkPerformance } from './sdk-performance'
import {
  importEntries,
  verifyFullRuntime,
  verifyReadmeExamples,
  verifySDKRuntime,
  verifyTarballConsumerTypes,
  verifyTarballConsumerRuntime,
} from './tarball-consumer'
import { assertCondition, collectExportPaths, readJson, repoRoot, verifyPackedDependencies } from './manifest-utils'
import type { PackageManifest } from './manifest-utils'

async function verifyPackages(tarballDirPath: string): Promise<number> {
  const tarballs = fs
    .readdirSync(tarballDirPath)
    .filter((entry) => entry.endsWith('.tgz'))
    .sort()
  assertCondition(tarballs.length > 0, `No package tarballs found in ${tarballDirPath}`)
  const consumerDir = fs.mkdtempSync(path.join(tmpdir(), 'popbill-consumer-'))

  try {
    const packages = tarballs.map((tarball, index) => {
      const packageDir = path.join(consumerDir, `package-${index}`)
      fs.mkdirSync(packageDir)
      execFileSync('tar', ['-xf', path.join(tarballDirPath, tarball), '-C', packageDir, '--strip-components=1'])
      const manifest = readJson<PackageManifest>(path.join(packageDir, 'package.json'))
      const { name } = manifest
      assertCondition(/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(name), `Invalid package name in ${tarball}`)
      assertCondition(manifest.engines?.node === '>=20', `${name} engines.node must be >=20`)
      const declarations = new Set(collectExportPaths(manifest.exports).filter((entry) => /\.d\.(?:ts|mts|cts)$/.test(entry)))
      if (manifest.types) declarations.add(manifest.types)
      assertCondition(declarations.size > 0, `${name} must ship TypeScript declarations`)
      for (const entry of declarations) {
        assertCondition(
          inside(packageDir, path.resolve(packageDir, entry)) && fs.existsSync(path.join(packageDir, entry)),
          `${name} tarball is missing ${entry}`
        )
      }
      const installedPackageDir = path.join(consumerDir, 'node_modules', name)
      assertCondition(!fs.existsSync(installedPackageDir), `Duplicate package tarballs for ${name}`)
      fs.mkdirSync(path.dirname(installedPackageDir), { recursive: true })
      fs.renameSync(packageDir, installedPackageDir)
      return manifest
    })

    const manifests = new Map(packages.map((pkg) => [pkg.name, pkg]))
    const names = [...isolatedNames, sdk + '-compat', sdk + '-juso']
    assertCondition(packages.length === names.length && names.every((name) => manifests.has(name)), 'Expected 6 SDK packages')
    verifyPackedDependencies(manifests)
    const isolatedDir = fs.mkdtempSync(path.join(tmpdir(), 'popbill-isolated-'))
    try {
      for (const name of isolatedNames) {
        const dir = path.join(consumerDir, 'node_modules', name)
        const manifest = manifests.get(name)!
        for (const dep of Object.keys(manifest.dependencies ?? {})) assertCondition(isolatedNames.includes(dep), 'Non-isolated dependency ' + dep)
        fs.cpSync(dir, path.join(isolatedDir, 'node_modules', name), { recursive: true })
      }
      const graph = inspectGraph(isolatedDir)
      verifySDKRuntime(isolatedDir)
      verifyTarballConsumerRuntime(isolatedDir)
      verifyTarballConsumerTypes(isolatedDir, true)
      verifyReadmeExamples(isolatedDir)
      await checkPerformance(isolatedDir, graph)
      const isolatedEntries: { id: string; cjs: boolean }[] = []
      const extraEntries: { id: string; cjs: boolean }[] = []
      for (const manifest of packages) {
        const { name } = manifest
        assertCondition(manifest.exports !== null && typeof manifest.exports === 'object', name + ' exports must be a subpath map')
        assertCondition(Object.hasOwn(manifest.exports, '.'), name + ' must export its root')
        const entries = isolatedNames.includes(name) ? isolatedEntries : extraEntries
        for (const [subpath, conditions] of Object.entries(manifest.exports)) {
          if (subpath === './package.json') continue
          const id = name + subpath.slice(1)
          entries.push({ id, cjs: false })
          if (collectExportPaths(conditions).some((p) => p.endsWith('.cjs'))) entries.push({ id, cjs: true })
        }
      }
      await importEntries(consumerDir, extraEntries)
      verifyFullRuntime(consumerDir)
      verifyTarballConsumerRuntime(consumerDir)
      verifyTarballConsumerTypes(consumerDir)
      await importEntries(isolatedDir, isolatedEntries)
      return packages.length
    } finally {
      fs.rmSync(isolatedDir, { recursive: true, force: true })
    }
  } finally {
    fs.rmSync(consumerDir, { recursive: true, force: true })
  }
}

async function main(): Promise<void> {
  const cliArgs = process.argv.slice(2).filter((arg) => arg !== '--')
  assertCondition(cliArgs.length <= 1 && !cliArgs[0]?.startsWith('--'), 'Usage: pnpm check:packages [tarball-directory]')
  const providedDirectory = cliArgs[0]
  const tarballDirPath = providedDirectory === undefined ? fs.mkdtempSync(path.join(tmpdir(), 'popbill-pack-')) : path.resolve(providedDirectory)

  try {
    if (providedDirectory === undefined) {
      execFileSync('pnpm', ['-r', '--filter', './packages/*', 'pack', '--silent', '--pack-destination', tarballDirPath], {
        cwd: repoRoot,
        stdio: 'inherit',
      })
    }
    assertCondition(fs.existsSync(tarballDirPath), `Tarball directory does not exist: ${tarballDirPath}`)
    const packageCount = await verifyPackages(tarballDirPath)
    console.log(`check:packages passed (packages=${packageCount}, dir=${tarballDirPath})`)
  } finally {
    if (providedDirectory === undefined) fs.rmSync(tarballDirPath, { recursive: true, force: true })
  }
}

void main().catch((error: unknown) => {
  console.error('check:packages failed', error)
  process.exitCode = 1
})
