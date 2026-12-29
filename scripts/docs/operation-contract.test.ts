import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { contracts, assertInventory, legacyOnly } from './operation-contract'

test('every public operation has its own path and every provider variant has an owner', () => {
  assertInventory(contracts)
  expect(contracts).toHaveLength(298)
  const services = new Set(contracts.map((c) => c.service))
  expect(services.size).toBe(13)
  const edges = contracts.flatMap((c) => c.requests.map((r) => c.service + '/' + r))
  expect(edges).toHaveLength(299)
  expect(new Set(edges).size).toBe(294)
  expect(Object.values(legacyOnly).flat()).toHaveLength(16)
  for (const service of services) {
    const group = contracts.filter((c) => c.service === service)
    const methods = (pkg: string, name: string) =>
      [...readFileSync('packages/' + pkg + '/src/services/' + name + '/methods.ts', 'utf8').matchAll(/(?:^|[\s,\[])'([\w]+)'/gm)]
        .map((m) => m[1])
        .sort()
    expect(methods('popbill', service)).toEqual(group.map((c) => c.method).sort())
    const provider = service.replaceAll('-', '').replace('hometax', 'ht')
    expect(methods('popbill-compat', provider)).toEqual([...new Set(group.flatMap((c) => c.requests)), ...(legacyOnly[service] ?? [])].sort())
  }
})
test('rejects hidden request loss, extra routes and duplicate public paths', () => {
  const update = (requests: string[]) => contracts.map((c) => (c.method === 'sendImageMessage' ? { ...c, requests } : c))
  expect(() => assertInventory(update(['sendMMS_multi']))).toThrow('message.sendImageMessage')
  expect(() => assertInventory(update(['sendMMS_multi', 'sendMMSBinary_multi', 'sendMMS']))).toThrow('message.sendImageMessage')
  expect(() => assertInventory(contracts.map((c) => (c.service === 'message' ? { ...c, slug: 'duplicate' } : c)))).toThrow('Duplicate path')
})
