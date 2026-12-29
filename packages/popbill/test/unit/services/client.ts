import { createPopbillClient, type PopbillError } from '@/index'

export function mockClient(responses: unknown[] = [], onError?: (error: PopbillError) => void) {
  const pending = [...responses]
  const calls: Request[] = []
  const client = createPopbillClient({
    linkId: 'CLIENT_LINK',
    userId: 'operator',
    secretKey: 'c2VjcmV0',
    isTest: true,
    onError,
    fetch: async (url, init) => {
      const request = new Request(url, init)
      calls.push(request)
      if (request.url.endsWith('/Token')) return Response.json({ session_token: 's', expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST' })
      if (!pending.length) throw new Error('Unexpected request ' + request.url)
      const data = pending.shift()
      return data instanceof Response ? data : Response.json(data)
    },
  })
  return { client, calls }
}
