import { promisify } from 'node:util'
import { contracts } from '../docs/operation-contract'
import { sdk, routes, specifier, services, inside } from './sdk-graph'
import { execFile, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { assertCondition, repoRoot } from './manifest-utils'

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
  execFileSync(runtimeNode, ['--input-type=module', '--eval', source], { cwd: consumerDir, timeout: 10_000, env: {}, stdio: 'pipe' })
}

const executeFile = promisify(execFile)
export const runtimeNode = process.env['POPBILL_CONSUMER_NODE'] || process.execPath

// Keep per-entry caches isolated. The cap also applies when a probe fails.
export async function importEntries(cwd: string, entries: { id: string; cjs: boolean }[]) {
  let cursor = 0
  async function worker() {
    while (cursor < entries.length) {
      const { id, cjs } = entries[cursor++]!
      const arg = JSON.stringify(id)
      const script = cjs ? 'require(' + arg + ')' : 'await import(' + arg + ')'
      try {
        await executeFile(runtimeNode, ['--input-type=' + (cjs ? 'commonjs' : 'module'), '--eval', script], { cwd, env: {}, timeout: 15000 })
      } catch (error) {
        cursor = entries.length
        throw new Error('Failed ' + (cjs ? 'require ' : 'import ') + id, { cause: error })
      }
    }
  }
  const results = await Promise.allSettled(Array.from({ length: 4 }, () => worker()))
  for (const r of results) if (r.status === 'rejected') throw r.reason
}

export function verifySDKRuntime(cwd: string) {
  const source = `
 import assert from 'node:assert/strict'
 import {createPopbillClient,PopbillError} from '@connextable/popbill'
 import {getErrorDefinition} from '@connextable/popbill/error-codes'
 import {checkBusinessStatus} from '@connextable/popbill/closedown/check-business-status'
 import * as closedown from '@connextable/popbill/closedown'
 import {fileURLToPath} from 'node:url'
 import path from 'node:path'
 const prefix=path.join(process.cwd(),'node_modules')+path.sep
 for(const id of ${JSON.stringify(routes.map(specifier))}){
   assert.ok(fileURLToPath(import.meta.resolve(id)).startsWith(prefix),id)
 }
 for(const id of ['@connextable/popbill-compat','@connextable/popbill-juso','@connextable/popbill/dist/index.mjs','@connextable/popbill/core/client']){
   await assert.rejects(import(id),e=>['ERR_PACKAGE_PATH_NOT_EXPORTED','ERR_MODULE_NOT_FOUND'].includes(e.code))
 }
 for(const [dir,slug,method] of ${JSON.stringify(contracts.map((c) => [c.service, c.slug, c.method]))}){
   const service=await import('@connextable/popbill/'+dir)
   const single=await import('@connextable/popbill/'+dir+'/'+slug)
   assert.deepEqual(Object.keys(single),[method])
   assert.equal(typeof service[method],'function')
   assert.equal(service[method],single[method])
 }
 let tokens=0, requests=0,hook
 const client=createPopbillClient({linkId:'LINK',secretKey:'c2VjcmV0',userId:'user',isTest:true,onError:e=>{hook=e},fetch:async(url,init)=>{
   if(String(url).endsWith('/Token')){tokens++;return Response.json({session_token:'token',expiration:'2099-01-01T00:00:00Z',serviceID:'POPBILL_TEST'})}
   requests++
   return Response.json({corpNum:'0000000001',state:'01'})
 }})
 const input={businessNumber:'1234567890',targetBusinessNumber:'0000000001'}
 assert.equal('services' in client,false)
 await Promise.all([closedown.checkBusinessStatus(client,input),checkBusinessStatus(client,input)])
 assert.equal(tokens,1)
 assert.equal(requests,2)
 await assert.rejects(checkBusinessStatus(client,{...input,targetBusinessNumber:''}),e=>e instanceof PopbillError && e===hook)
 assert.equal(typeof getErrorDefinition(-11000000),'object')
 console.log('isolated SDK consumer',process.version,'4 packages, 314 ESM paths, 298 shared functions')
 `
  execFileSync(runtimeNode, ['--input-type=module', '--eval', source], { cwd, env: {}, timeout: 15000, stdio: 'inherit' })
}

function sdkTypes() {
  const lines = [
    "import {createPopbillClient,type PopbillClient,type PopbillCallOptions} from '@connextable/popbill'",
    "import {getErrorDefinition} from '@connextable/popbill/error-codes'",
    "import {createPopbillWebhookReceiver} from '@connextable/popbill/webhook'",
    "import {getMessageStatesByReceiptNumbers} from '@connextable/popbill/message'",
    'type IsAny<T> = 0 extends (1 & T) ? true : false',
    'type Expect<T extends true> = T',
    'type Typed<T> = IsAny<T> extends true ? false : true',
    'type Equal<A,B> = [A,B] extends [B,A] ? true:false',
    'type CheckUnknown=Expect<Equal<Awaited<ReturnType<typeof getMessageStatesByReceiptNumbers>>,unknown>>',
    'declare const client:PopbillClient',
    'getErrorDefinition(1)',
    "createPopbillWebhookReceiver({authentication:{type:'none'}})",
    '// @ts-expect-error the root has no service tree',
    'client.services',
    '// @ts-expect-error internal modules are private',
    "import {getState} from '@connextable/popbill/core/client'",
    '// @ts-expect-error services do not leak through the root',
    "import {sendShortMessage} from '@connextable/popbill'",
    'type Handle=Expect<Equal<ReturnType<typeof createPopbillClient>,PopbillClient>>',
  ]
  services.forEach((d, i) => lines.push('import * as s' + i + " from '" + sdk + '/' + d + "'"))
  for (const [i, c] of contracts.entries()) {
    const fn = 'f' + i,
      exported = 's' + services.indexOf(c.service) + '.' + c.method
    lines.push(
      'import { ' + c.method + ' as ' + fn + " } from '" + sdk + '/' + c.service + '/' + c.slug + "'",
      'type A' + i + '=Parameters<typeof ' + fn + '>',
      'type R' + i + '=Awaited<ReturnType<typeof ' + fn + '>>',
      'type C' +
        i +
        '=[Expect<Equal<typeof ' +
        fn +
        ',typeof ' +
        exported +
        '>>,Expect<Typed<typeof ' +
        fn +
        '>>,Expect<Typed<A' +
        i +
        '[1]>>,Expect<Typed<R' +
        i +
        '>>,Expect<Equal<A' +
        i +
        ',[PopbillClient,A' +
        i +
        '[1],PopbillCallOptions?]>>,Expect<Equal<ReturnType<typeof ' +
        fn +
        '>,Promise<R' +
        i +
        '>>>]'
    )
  }
  lines.push(
    '// @ts-expect-error a client and input are both required',
    'f0(client)',
    '// @ts-expect-error object copies cannot be constructed from an empty object',
    'f0({},{} as A0[1])',
    '// @ts-expect-error third parameter is a call options object',
    'f0(client,{} as A0[1],true)'
  )
  return lines.join('\n')
}

/** Compile the published examples in the same isolated consumer as the public types. */
function readmeExamples(cwd: string) {
  const examples = [
    ['quick-start', path.join(repoRoot, 'README.md')],
    ['sdk-readme', path.join(cwd, 'node_modules', sdk, 'README.md')],
  ] as const
  return examples.map(([name, readme]) => {
    const markdown = fs.readFileSync(readme, 'utf8')
    const blocks = [...markdown.matchAll(/^```ts\r?\n([\s\S]*?)^```\s*$/gm)]
    assertCondition(blocks.length > 0, 'Missing TypeScript example in ' + readme)
    const file = path.join(cwd, name + '.mts')
    fs.writeFileSync(file, blocks.map((block) => block[1]).join('\n'))
    return file
  })
}

export function verifyReadmeExamples(cwd: string) {
  const source = `
    import assert from 'node:assert/strict'
    let rejectPoint = false
    globalThis.fetch = async (target) => {
      const url = new URL(target instanceof Request ? target.url : target)
      if (url.pathname === '/POPBILL_TEST/Token')
        return Response.json({ session_token:'fixture', serviceID:'POPBILL_TEST', userID:'1234567890', expiration:'2099-01-01T00:00:00Z' })
      if (url.hostname === 'popbill-test.linkhub.co.kr' && url.pathname === '/CorpInfo') return Response.json({ corpName:'Example' })
      if (url.pathname === '/POPBILL_TEST/Point') {
        if (rejectPoint) return Response.json({ code: -11000000, message: 'fixture' }, { status: 400 })
        return Response.json({ remainPoint:'12.50' })
      }
      throw new Error('Unexpected README request: ' + url.pathname)
    }
    const output = []
    console.log = (...args) => output.push(args)
    await import('./quick-start.mjs')
    const {handleWebhook} = await import('./sdk-readme.mjs')
    assert.deepEqual(output, [['Example'], ['Example'], ['12.50']])

    const errors = []
    console.error = (...args) => errors.push(args)
    rejectPoint = true
    await import('./sdk-readme.mjs?error')
    const { getErrorDefinition } = await import('@connextable/popbill/error-codes')
    assert.deepEqual(errors, [['common.getMemberPointBalance', 'request_api', -11000000], [getErrorDefinition(-11000000).message]])

    const request = new Request('https://example.invalid/webhook', {
      method:'POST',
      headers:{'Content-Type':'application/json','X-Api-Key':'example','Pb-Webhook-Type':'TAXINVOICE.STATE','Pb-Webhook-MID':'sample','Pb-Webhook-Corpnum':'1234567890'},
      body:JSON.stringify({eventType:'Issue',itemKey:'invoice',stateCode:'300'}),
    })
    const saved = []
    const response = await handleWebhook(request, async message => saved.push(message.messageId))
    assert.deepEqual(saved, ['sample'])
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), {result:'OK'})
  `
  execFileSync(runtimeNode, ['--input-type=module', '--eval', source], {
    cwd,
    timeout: 15000,
    stdio: 'pipe',
    env: {
      POPBILL_LINK_ID: 'LINK',
      POPBILL_SECRET_KEY: 'c2VjcmV0',
      POPBILL_USER_ID: 'operator',
      POPBILL_CORP_NUM: '1234567890',
      POPBILL_WEBHOOK_API_KEY: 'example',
    },
  })
  console.log('README examples passed (repository and packed SDK)')
}

export function verifyTarballConsumerTypes(consumerDir: string, isolated = false): void {
  const examples = isolated ? readmeExamples(consumerDir) : []
  const file = path.join(consumerDir, 'consumer-contracts.mts')
  fs.writeFileSync(file, isolated ? sdkTypes() : consumerSource, 'utf8')
  const roots = path.join(repoRoot, 'node_modules/@types')
  const nodeTypes = fs.realpathSync(path.join(roots, 'node'))
  const compilerLib = path.join(
    path.dirname(
      require.resolve('@typescript/typescript-' + process.platform + '-' + process.arch + '/package.json', { paths: [path.dirname(compilerPath)] })
    ),
    'lib'
  )
  const allowed = [
    compilerLib,
    consumerDir,
    path.dirname(path.dirname(compilerPath)),
    nodeTypes,
    path.dirname(require.resolve('undici-types/package.json', { paths: [nodeTypes] })),
  ]
  for (const moduleResolution of ['NodeNext', 'Bundler']) {
    let result: string
    try {
      result = execFileSync(
        process.execPath,
        [
          compilerPath,
          ...(isolated && moduleResolution === 'NodeNext' ? [] : ['--noEmit']),
          '--strict',
          '--skipLibCheck',
          'false',
          '--listFiles',
          '--target',
          'ES2022',
          '--module',
          moduleResolution === 'Bundler' ? 'ESNext' : 'NodeNext',
          '--moduleResolution',
          moduleResolution,
          '--types',
          'node',
          '--typeRoots',
          roots,
          file,
          ...examples,
        ],
        { cwd: consumerDir, timeout: 45000, env: {}, maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' }
      )
    } catch (error) {
      if (error instanceof Error && 'stdout' in error && typeof error.stdout === 'string')
        console.log(
          error.stdout
            .split('\n')
            .filter((line) => line.includes('error TS'))
            .slice(0, 20)
            .join('\n')
        )
      throw error
    }
    const files = new Set(
      result
        .trim()
        .split(/\r?\n/)
        .map((f) => fs.realpathSync(path.resolve(consumerDir, f)))
    )
    for (const entry of files)
      assertCondition(
        allowed.some((root) => inside(root, entry)),
        'Type resolved outside consumer: ' + entry
      )
    if (isolated)
      for (const key of routes) {
        const name = key === '.' ? 'index' : key.slice(2) + (key.split('/').length === 2 ? '/index' : '')
        const declaration = path.join(consumerDir, 'node_modules', sdk, 'dist', name + '.d.mts')
        assertCondition(files.has(declaration), 'Unresolved SDK declaration ' + declaration)
      }
    console.log('Strict consumer', isolated ? 'SDK only' : 'all packages', moduleResolution, files.size, 'files')
  }
}
export function verifyFullRuntime(cwd: string) {
  const source = `
 const assert=require('node:assert/strict')
 const entry='@connextable/popbill-compat'
 const config={LinkID:'LINK',SecretKey:'c2VjcmV0',IsTest:true}
 async function check(load){
   const callback=await load(entry),promise=await load(entry+'/promise'),factory=await load(entry+'/factory'),errors=await load(entry+'/errors')
   callback.config(config)
   promise.config(config)
   assert.equal(typeof callback.TaxinvoiceService().getInfo,'function')
   assert.equal(typeof promise.TaxinvoiceService().getInfo,'function')
   assert.equal(typeof factory.createTaxinvoicePromiseService(config).getInfo,'function')
   assert.equal(typeof errors.createInputValidationError,'function')
 }
 ;(async()=>{await check(require);await check(id=>import(id))
 const {createJusoLinkClient}=await import('@connextable/popbill-juso')
 assert.equal(typeof createJusoLinkClient({accessId:'fixture',linkId:'LINK',secretKey:'c2VjcmV0'}).services.juso.searchAddresses,'function')
 console.log('Full SDK consumer',process.version,'6 packages, compat ESM and CJS, JusoLink')
 })().catch(error=>{console.error(error);process.exitCode=1})
 `
  execFileSync(runtimeNode, ['--input-type=commonjs', '--eval', source], { cwd, env: {}, timeout: 15000, stdio: 'inherit' })
}
