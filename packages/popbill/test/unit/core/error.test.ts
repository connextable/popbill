import { expect, test } from 'vitest'
import { PopbillError, providerError } from '@/core/error'
import { getErrorDefinition } from '@/error-codes'
import { POPBILL_ERROR_CODE_DEFINITIONS } from '@connextable/popbill-spec/error-codes'

test('code lookup is opt-in and preserves unknown codes', () => {
  const entry = POPBILL_ERROR_CODE_DEFINITIONS[0]!
  expect(getErrorDefinition(entry.code)).toBe(entry)
  expect(getErrorDefinition(Number.MAX_SAFE_INTEGER)).toBeUndefined()
  expect(providerError({ code: '-1234', message: 'rejected' })).toEqual({ code: -1234, message: 'rejected' })
  for (const code of [Number.MAX_SAFE_INTEGER + 1, '1.5', '9007199254740992', '']) expect(providerError({ code, message: 'invalid' })).toBeUndefined()
  expect(providerError(new DOMException('cancel', 'AbortError'))).toBeUndefined()
  expect(providerError(Object.assign(new Error('failed'), { code: -1 }))).toBeUndefined()
})

test('diagnostics retain their original objects without serializing credentials', () => {
  const cause = { secret: 'private' }
  const failure = new PopbillError({
    type: 'timeout',
    stage: 'issue_token',
    operation: 'common.getCompanyInfo',
    message: 'timeout',
    raw: cause,
    cause,
    abort: { source: 'request_timeout', reason: cause },
  })
  expect(failure).toBeInstanceOf(Error)
  expect(failure.code).toBe(-99999997)
  expect(failure.stack).toContain('PopbillError')
  expect(failure.raw).toBe(cause)
  expect(failure.cause).toBe(cause)
  expect(failure.abort?.reason).toBe(cause)
  expect(JSON.stringify(failure)).not.toContain('private')
})
