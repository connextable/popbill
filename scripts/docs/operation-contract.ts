import { readFileSync } from 'node:fs'

/** Immutable public surface and request variants from 2.2.1. Never used by the SDK at runtime. */
export const contracts = readFileSync(new URL('./fixtures/popbill-2.2.1.tsv', import.meta.url), 'utf8')
  .trimEnd()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [service, method, slug, group, input, output, raw] = line.split('\t')
    if (!service || !method || !slug || !group || !input || !output || !raw) throw new Error('Incomplete SDK contract: ' + line)
    return { service, method, slug, group, input, output, requests: raw.split(',') }
  })
export type OperationContract = (typeof contracts)[number]

export const legacyOnly: Record<string, string[]> = {
  common: ['getPopbillURL'],
  fax: ['getURL'],
  kakao: ['sendATS_one', 'sendFTS_one', 'sendFMS_one', 'getURL'],
  message: [
    'sendSMS',
    'sendSMS_multi',
    'sendLMS',
    'sendLMS_multi',
    'sendXMS',
    'sendXMS_multi',
    'sendMMS',
    'sendMMSBinary',
    'sendMessage_MMS',
    'getURL',
  ],
}
export function assertInventory(rows: OperationContract[]) {
  const paths = new Set<string>()
  const byName = new Map(rows.map((row) => [row.service + '.' + row.method, row]))
  for (const row of rows) {
    const path = (row.service + '/' + row.slug).toLowerCase()
    if (paths.has(path)) throw new Error('Duplicate path ' + path)
    paths.add(path)
  }
  for (const item of contracts) {
    const key = item.service + '.' + item.method
    const entry = byName.get(key)
    if (
      !entry ||
      entry.slug !== item.slug ||
      entry.group !== item.group ||
      entry.input !== item.input ||
      entry.output !== item.output ||
      entry.requests.join() !== item.requests.join()
    )
      throw new Error('Contract mismatch ' + key)
  }
  if (rows.length !== contracts.length) throw new Error('Unexpected operation')
}
