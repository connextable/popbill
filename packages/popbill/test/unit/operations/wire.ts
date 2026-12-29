import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { createPopbillClient } from '@/core'

interface Case {
  name: string
  input: unknown
  expected: Record<string, unknown>
  response: unknown
  result: unknown
}
/** Request traces captured from real 2.2.1 calls with synthetic input and injected fetch. */
export function wireCases(group: string, api: object) {
  const cases = JSON.parse(readFileSync(new URL('./fixtures/' + group + '.json', import.meta.url), 'utf8')) as Case[]
  test.each(cases)('$name matches the provider wire contract and public result', async ({ name, input, expected, response, result }) => {
    const calls: unknown[] = []
    let succeed = false
    let scopes: string[] = []
    const client = createPopbillClient({
      linkId: 'LINK',
      userId: 'operator',
      secretKey: 'c2VjcmV0',
      isTest: true,
      fetch: async (target, init) => {
        const url = new URL(target instanceof Request ? target.url : target)
        if (url.pathname.endsWith('/Token')) {
          scopes = (JSON.parse(init?.body as string) as { scope: string[] }).scope
          return Response.json({ session_token: 's', expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST', userID: '1234567890' })
        }
        const h = new Headers(init?.headers)
        const type = h.get('content-type') ?? ''
        const payload = init?.body
        const raw = payload == null ? null : typeof payload === 'string' ? payload : Buffer.from(payload as Uint8Array).toString('latin1')
        const boundary = type.split('boundary=')[1]
        const body = boundary ? raw?.replaceAll(boundary, 'BOUNDARY') : raw
        calls.push({
          route: url.host + url.pathname + url.search,
          verb: init?.method,
          override: h.get('X-HTTP-Method-Override'),
          user: h.get('x-pb-userid'),
          submitId: h.get('x-pb-submit-id'),
          digest: h.get('x-pb-message-digest'),
          scopes,
          contentType: type.split('boundary=')[0],
          body,
          authorization: h.get('authorization'),
        })
        if (succeed)
          return name.startsWith('download')
            ? new Response(new Uint8Array([12, 32, 91]), { headers: { 'content-type': 'application/pdf' } })
            : Response.json(response)
        return Response.json({ code: -1234, message: 'fixture' }, { status: 400 })
      },
    })
    const request: unknown = JSON.parse(JSON.stringify(input), (_key, value: unknown) =>
      value === '__file__' ? fileURLToPath(new URL('./fixture.txt', import.meta.url)) : value === '__bytes__' ? Buffer.from([0, 255, 1, 2]) : value
    )
    const original = JSON.stringify(request)
    const method = name.split('#')[0]!
    const fn = (api as Record<string, (client: object, input: unknown) => Promise<unknown>>)[method]!
    await expect(fn(client, request)).rejects.toMatchObject({ code: -1234, stage: 'request_api', type: 'api_response', status: 400 })
    const trace = [{ ...expected, authorization: scopes.length ? 'Bearer s' : null }]
    expect(calls).toEqual(trace)
    calls.length = 0
    succeed = true
    const actual = await fn(client, request)
    expect(JSON.parse(JSON.stringify(actual)) as unknown).toEqual(result)
    expect(JSON.stringify(request)).toBe(original)
    expect(calls).toEqual(trace)
  })
}
