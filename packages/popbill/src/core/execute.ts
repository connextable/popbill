import { throwIfRequestAborted, type PopbillRequestClient, type PopbillRequestOptions } from '@connextable/popbill-runtime/client'
import type { LinkhubTokenResponse, LinkhubPointClient, PointCallOptions } from '@connextable/popbill-runtime/auth'
import { invokeUserCallback } from '@connextable/popbill-utils'
import { getState, type PopbillCallOptions, type PopbillClient } from './client'
import { getSession, type Scopes } from './session'
import { invalid } from './error'
import { failure } from './failure'

type Access = Scopes | 'anonymous' | 'point'
export interface CallContext {
  readonly linkId: string
  readonly userId: string
  readonly signal?: AbortSignal
  readonly requestClient: PopbillRequestClient
  point<T>(business: string, send: (api: LinkhubPointClient, token: LinkhubTokenResponse, options: PointCallOptions) => Promise<T>): Promise<T>
  invalidate(business: string): void
}

function requireBusiness(value: unknown): asserts value is string {
  if (typeof value !== 'string' || !value.trim()) throw invalid('팝빌회원 사업자번호가 입력되지 않았습니다.')
}

export async function execute<T>(
  client: PopbillClient,
  options: PopbillCallOptions | undefined,
  operation: string,
  access: Access,
  run: (context: CallContext) => Promise<T>
): Promise<T> {
  const state = getState(client)
  const { config } = state
  const signal = options?.signal
  function request<R>(input: PopbillRequestOptions, send: (api: PopbillRequestClient, options: PopbillRequestOptions) => Promise<R>) {
    throwIfRequestAborted(signal)
    if (access === 'point') throw new Error('Unexpected API request for a point operation')
    if (access === 'anonymous') {
      if (input.corpNum !== undefined) throw invalid('Anonymous endpoints cannot use member authentication.')
      return send(getSession(state).anonymous, { ...input, signal })
    }
    requireBusiness(input.corpNum)
    const session = getSession(state)
    return session.guarded(input.corpNum, signal, (guard) => send(session.api(access), { ...input, ...guard }))
  }
  try {
    throwIfRequestAborted(signal)
    const result = await run({
      linkId: config.linkId,
      userId: config.userId,
      signal,
      requestClient: {
        requestJson: <R>(input: PopbillRequestOptions) => request(input, (api, opts) => api.requestJson<R>(opts)),
        requestBinary: (input) => request(input, (api, opts) => api.requestBinary(opts)),
      },
      async point(business, send) {
        if (access !== 'point') throw new Error('Unexpected point request')
        requireBusiness(business)
        const session = getSession(state)
        return session.guarded(business, signal, async (guard) => {
          let token: LinkhubTokenResponse
          try {
            token = await session.points.getToken(business, guard)
          } catch (cause) {
            throw Object.assign(new Error('Point token issuance failed'), { requestStage: 'issue_token', cause })
          }
          return send(session.auth, token, guard)
        })
      },
      invalidate: (business) => state.session?.invalidate(business),
    })
    throwIfRequestAborted(signal)
    return result
  } catch (cause) {
    const error = failure(operation, cause)
    invokeUserCallback(config.onError, error)
    throw error
  }
}
