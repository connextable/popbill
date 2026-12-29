import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { repoRoot } from './manifest-utils'

const require = createRequire(import.meta.url)
const compilerPath = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin', 'tsc')

// Compile these examples against the extracted packages, without workspace source aliases.
// Explicit any checks catch declarations that silently degrade when dependencies were not built.
const consumerSource = `
import { getCompanyInfo, getMemberPointBalance } from '@connextable/popbill/common'
import { downloadInvoicePDF } from '@connextable/popbill/tax-invoice/download-invoice-pdf'
import { createPopbillClient, type PopbillCallOptions, type PopbillError } from '@connextable/popbill'
import { createPopbillWebhookReceiver, PopbillWebhookError } from '@connextable/popbill/webhook'
import { PopbillWebhookTypes, type TaxInvoiceStateWebhookBody } from '@connextable/popbill-spec/webhook'
import { createTaxinvoicePromiseService } from '@connextable/popbill-compat/factory'
import { createJusoLinkClient } from '@connextable/popbill-juso'
import { LinkhubAuthScope } from '@connextable/popbill-runtime'
import { JusoLinkAuthScopes, type JusoLinkIssueTokenApiRequestBody } from '@connextable/popbill-spec'
import { sha1Base64 } from '@connextable/popbill-utils'

type IsAny<T> = 0 extends (1 & T) ? true : false
type RejectAny<T extends false> = T
type ModernClient = ReturnType<typeof createPopbillClient>
type LegacyService = ReturnType<typeof createTaxinvoicePromiseService>
type JusoClient = ReturnType<typeof createJusoLinkClient>
type WebhookReceiver = ReturnType<typeof createPopbillWebhookReceiver>

export type PublicContractsRemainTyped = [
  RejectAny<IsAny<WebhookReceiver>>,
  RejectAny<IsAny<ReturnType<WebhookReceiver['parse']>['events'][number]>>,
  RejectAny<IsAny<typeof LinkhubAuthScope>>,
  RejectAny<IsAny<typeof JusoLinkAuthScopes>>,
  RejectAny<IsAny<ModernClient>>,
  RejectAny<IsAny<LegacyService>>,
  RejectAny<IsAny<JusoClient>>,
  RejectAny<IsAny<Awaited<ReturnType<LegacyService['getUnitCost']>>>>,
  RejectAny<IsAny<Awaited<ReturnType<typeof getMemberPointBalance>>['remainingPoints']>>,
  RejectAny<IsAny<Awaited<ReturnType<JusoClient['services']['juso']['searchAddresses']>>['addresses'][number]['roadNameAddress']>>,
  RejectAny<IsAny<ReturnType<typeof sha1Base64>>>,
]

const scope: '200' = LinkhubAuthScope.AddressSearch
const tokenBody: JusoLinkIssueTokenApiRequestBody = { scope: [JusoLinkAuthScopes.AddressSearch] }
void scope
void tokenBody
// Address-search authentication omits a member's business number.
// @ts-expect-error JusoLink does not accept access_id.
const memberTokenBody: JusoLinkIssueTokenApiRequestBody = { scope: ['200'], access_id: '1234567890' }
void memberTokenBody

declare const modern: ModernClient
declare const legacy: LegacyService
declare const juso: JusoClient
const injectedModern = createPopbillClient({ linkId: 'LINK', secretKey: 'c2VjcmV0', userId: 'operator', fetch: globalThis.fetch })
void injectedModern
const callOptions: PopbillCallOptions = { signal: new AbortController().signal }
getCompanyInfo(modern, { businessNumber: '1234567890' }, callOptions)
downloadInvoicePDF(modern, { businessNumber: '1234567890', invoiceDocumentKeyType: 'SELL', invoiceManagementKey: 'KEY' }, callOptions)
declare const sdkError: PopbillError
const abortSource: 'signal' | 'request_timeout' | undefined = sdkError.abort?.source
void abortSource
getMemberPointBalance(modern, { businessNumber: '1234567890' }).then((balance) => {
  const remainingPoints: string = balance.remainingPoints
  return remainingPoints
})
// @ts-expect-error Modern methods take an object with a string business number.
getMemberPointBalance(modern, { businessNumber: 1234567890 })
const unitCost: Promise<string> = legacy.getUnitCost('1234567890')
void unitCost
// @ts-expect-error The legacy unit-cost endpoint has no UserID parameter.
legacy.getUnitCost('1234567890', 'user-id')
juso.services.juso.searchAddresses({ searchKeyword: '삼성동', pageSize: 20 })
// @ts-expect-error Pagination is numeric in the object API.
juso.services.juso.searchAddresses({ searchKeyword: '삼성동', pageSize: '20' })
const digest: string = sha1Base64(new Uint8Array([97, 98, 99]))
void digest
const webhook = createPopbillWebhookReceiver({ authentication: { type: 'apiKey', apiKey: 'example' } })
const original: TaxInvoiceStateWebhookBody = { eventType: 'Issue', itemKey: 'document' }
const delivery = webhook.parse({ headers: { 'Pb-Webhook-Type': PopbillWebhookTypes.TaxInvoice, 'Pb-Webhook-MID': 'id', 'Pb-Webhook-Corpnum': '1234567890', 'X-Api-Key': 'example' }, body: original })
for (const event of delivery.events) {
  if (event.kind === 'taxInvoice.state') {
    const state: number | string | null | undefined = event.data.stateCode
    void state
    const supplierName: string | undefined = event.data.supplierCompanyName
    void supplierName
    // @ts-expect-error State callbacks do not promise party details from the full invoice API.
    const guaranteedSupplierName: string = event.data.supplierCompanyName
    void guaranteedSupplierName
    // @ts-expect-error Domain narrowing excludes messaging fields.
    event.data.receiptNumber
  }
  if (event.kind === 'unknown') {
    // @ts-expect-error Unknown provider events require application inspection.
    event.data.stateCode
  }
}
const response: Response = new Response(webhook.createSuccessResponse().body, webhook.createSuccessResponse())
void response
const authError = new PopbillWebhookError('AUTHENTICATION_FAILED', 'example')
void authError
// @ts-expect-error Authentication must be explicitly configured.
createPopbillWebhookReceiver({})
`

/** Exercise the bundled subpath without workspace aliases or API credentials. */
export function verifyTarballConsumerRuntime(consumerDir: string): void {
  const source = `
    import assert from 'node:assert/strict'
    import { createPopbillWebhookReceiver } from '@connextable/popbill/webhook'
    const receiver = createPopbillWebhookReceiver({ authentication: { type: 'none' } })
    const message = receiver.parse({
      headers: { 'Pb-Webhook-Type': 'TAXINVOICE.STATE', 'Pb-Webhook-MID': 'packaged', 'Pb-Webhook-Corpnum': '1234567890' },
      body: { eventType: 'Issue', itemKey: 'item', stateCode: '300' },
    })
    assert.equal(message.events[0].kind, 'taxInvoice.state')
    assert.equal(message.events[0].data.stateCode, 300)
    const acknowledgement = receiver.createSuccessResponse()
    assert.equal(acknowledgement.status, 200)
    assert.deepEqual(JSON.parse(acknowledgement.body), { result: 'OK' })
  `
  execFileSync(process.execPath, ['--input-type=module', '--eval', source], { cwd: consumerDir, timeout: 10_000, env: {}, stdio: 'inherit' })
}

export function verifyTarballConsumerTypes(consumerDir: string): void {
  const consumerFilePath = path.join(consumerDir, 'consumer-contracts.mts')
  fs.writeFileSync(consumerFilePath, consumerSource, 'utf8')
  execFileSync(
    process.execPath,
    [
      compilerPath,
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--target',
      'ES2022',
      '--module',
      'NodeNext',
      '--moduleResolution',
      'NodeNext',
      '--types',
      'node',
      '--typeRoots',
      path.join(repoRoot, 'node_modules/@types'),
      consumerFilePath,
    ],
    { cwd: consumerDir, timeout: 30_000, env: {}, stdio: 'inherit' }
  )
}
