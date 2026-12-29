import type { RequestAbortInfo } from '@connextable/popbill-runtime/client'
import { parseSafeInteger } from '@connextable/popbill-utils'

export const PopbillErrorType = {
  InputValidation: 'input_validation',
  ApiResponse: 'api_response',
  Http: 'http',
  Network: 'network',
  Timeout: 'timeout',
  Unknown: 'unknown',
} as const

export const PopbillErrorStage = {
  ValidateInput: 'validate_input',
  IssueToken: 'issue_token',
  RequestApi: 'request_api',
  Unknown: 'unknown',
} as const

export type PopbillErrorType = (typeof PopbillErrorType)[keyof typeof PopbillErrorType]
export type PopbillErrorStage = (typeof PopbillErrorStage)[keyof typeof PopbillErrorStage]
export type PopbillAbortInfo = RequestAbortInfo
const fallbackCode: Record<PopbillErrorType, number> = {
  input_validation: -99999999,
  api_response: -99999999,
  http: -99999996,
  network: -99999998,
  timeout: -99999997,
  unknown: -99999999,
}

interface Failure {
  type: PopbillErrorType
  stage: PopbillErrorStage
  operation: string
  message: string
  code?: number
  status?: number
  raw?: unknown
  cause?: unknown
  abort?: PopbillAbortInfo
  retriable?: boolean
}

/** One failure per public call. Raw payloads are available explicitly, never in JSON logs. */
export class PopbillError extends Error {
  readonly type: PopbillErrorType
  readonly stage: PopbillErrorStage
  readonly operation: string
  readonly code: number
  readonly status?: number
  readonly retriable: boolean
  declare readonly raw?: unknown
  declare readonly abort?: PopbillAbortInfo

  constructor(failure: Failure) {
    super(failure.message, { cause: failure.cause })
    this.name = 'PopbillError'
    this.type = failure.type
    this.stage = failure.stage
    this.operation = failure.operation
    this.code = failure.code ?? fallbackCode[failure.type]
    this.status = failure.status
    this.retriable = failure.retriable ?? false
    Object.defineProperties(this, { raw: { value: failure.raw }, abort: { value: failure.abort } })
  }
}

/** Only an explicitly validated provider body can supply an API error code. */
export function providerError(body: unknown) {
  if (!body || typeof body !== 'object' || body instanceof Error || !('code' in body) || !('message' in body) || typeof body.message !== 'string')
    return
  const code = parseSafeInteger(body.code)
  return code === undefined ? undefined : { code, message: body.message }
}

export class InputError extends Error {}
export function invalid(message: string): InputError {
  return new InputError(message)
}
