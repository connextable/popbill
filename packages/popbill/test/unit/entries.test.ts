import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { describe, expect, test } from 'vitest'
import { barrel, inventory, slug } from '../../build/entries'

describe('SDK public paths', () => {
  test('derives all paths without evaluating a service', () => {
    const current = inventory(process.cwd())
    expect(current).toEqual(inventory(process.cwd()))
    expect(current.rows).toHaveLength(298)
    const manifest = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { exports: unknown }
    expect(manifest.exports).toEqual(current.exports)
    for (const service of new Set(current.rows.map((r) => r.service))) {
      const methods = current.rows.filter((r) => r.service === service).map((r) => r.method)
      const contents = fs.readFileSync('src/services/' + service + '/index.ts', 'utf8')
      expect(contents).toBe(barrel(methods, contents.includes("export type * from './types'")))
    }
    expect(Object.keys(current.exports)).toHaveLength(315)
    expect(Object.keys(current.entry)).toHaveLength(314)
    expect(current.exports['./tax-invoice/get-invoice-pdf-url']).toEqual({
      types: './dist/tax-invoice/get-invoice-pdf-url.d.mts',
      import: './dist/tax-invoice/get-invoice-pdf-url.mjs',
    })
    expect(slug('getInvoiceXML')).toBe('get-invoice-xml')
    expect(slug('getCashbillPDFURL')).toBe('get-cashbill-pdf-url')
  })
})

test('fails closed on duplicate slugs and empty manifests', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'entries-test-'))
  try {
    const dir = path.join(root, 'src/services/example')
    fs.mkdirSync(dir, { recursive: true })
    const file = path.join(dir, 'methods.ts')
    fs.writeFileSync(file, "['getURL', 'getUrl']")
    expect(() => inventory(root)).toThrow('Duplicate SDK entry')
    fs.writeFileSync(file, '[]')
    expect(() => inventory(root)).toThrow('No SDK members')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
