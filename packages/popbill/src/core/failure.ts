import { isFetchRequestError, isPopbillRequestStageError, isRequestAbortError, isResponseBodyError } from '@connextable/popbill-runtime/client'
import { normalizeErrorMessage } from '@connextable/popbill-utils'
import { InputError, PopbillError, providerError } from './error'

const NETWORK_ERROR_CODES = new Set([
  'ECONNRESET',
  'ECONNREFUSED',
  'ECONNABORTED',
  'ENOTFOUND',
  'EAI_AGAIN',
  'ETIMEDOUT',
  'EPIPE',
  'ENETUNREACH',
  'EHOSTUNREACH',
  'UND_ERR_SOCKET',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
  'UND_ERR_RES_CONTENT_LENGTH_MISMATCH',
])

function isNetworkError(error: unknown): error is Error {
  if (!(error instanceof Error)) {
    return false
  }

  const visited = new Set<unknown>()
  let current: unknown = error
  let hasErrorCode = false
  while (current instanceof Error && !visited.has(current)) {
    visited.add(current)
    const code = (current as NodeJS.ErrnoException).code
    if (code !== undefined && code !== null) {
      if (typeof code === 'string' && NETWORK_ERROR_CODES.has(code)) return true
      hasErrorCode = true
    }
    current = current.cause
  }

  // Retain Node fetch's unadorned failure without treating arbitrary local errors as network failures.
  return !hasErrorCode && error.name === 'TypeError' && error.message === 'fetch failed'
}

export function failure(operation: string, thrown: unknown): PopbillError {
  if (thrown instanceof PopbillError) return thrown
  if (thrown instanceof InputError)
    return new PopbillError({ operation, type: 'input_validation', stage: 'validate_input', message: thrown.message, cause: thrown })
  const staged = isPopbillRequestStageError(thrown)
  const stage = staged ? thrown.requestStage : 'unknown'
  const cause = staged ? thrown.cause : thrown
  if (isRequestAbortError(cause)) {
    const { abort } = cause
    return new PopbillError({
      operation,
      stage,
      type: abort.source === 'request_timeout' ? 'timeout' : 'unknown',
      abort,
      raw: abort.reason,
      message: normalizeErrorMessage(abort.reason),
      cause,
    })
  }
  const bodyFailed = isResponseBodyError(cause)
  const failedTransport = isFetchRequestError(cause)
  if (!bodyFailed && !failedTransport && cause instanceof Error && 'status' in cause && typeof cause.status === 'number' && 'body' in cause) {
    const { body, status } = cause
    const parsed = providerError(body)
    return new PopbillError({
      operation,
      stage,
      cause,
      status,
      raw: body,
      type: parsed ? 'api_response' : 'http',
      message: parsed?.message ?? 'HTTP ' + status,
      code: parsed?.code,
      retriable: status >= 500,
    })
  }
  const raw = bodyFailed || failedTransport ? cause.cause : cause
  const network = isNetworkError(raw)
  return new PopbillError({
    operation,
    stage,
    type: network ? 'network' : 'unknown',
    cause: raw,
    raw,
    message: normalizeErrorMessage(raw),
    retriable: network && !bodyFailed,
  })
}
