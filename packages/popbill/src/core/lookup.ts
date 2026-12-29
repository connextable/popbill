import type { CallContext } from './execute'
import { validateCorpNum } from './validation'
import { invalid } from './error'
export async function requestLookup<T>(
  context: CallContext,
  corpNum: string,
  uri: string,
  userId?: string,
  method = 'GET',
  body?: unknown
): Promise<T> {
  validateLookupCorpNum(corpNum)
  return context.requestClient.requestJson<T>({ corpNum, uri, userId, method, body: body === undefined ? undefined : JSON.stringify(body) })
}

export function validateLookupCorpNum(corpNum: string): void {
  const error = validateCorpNum(corpNum)
  if (error) throw error
}

export function requireLookupText(value: unknown, message: string): asserts value is string {
  if (typeof value !== 'string' || value.trim().length === 0) throw invalid(message)
}
