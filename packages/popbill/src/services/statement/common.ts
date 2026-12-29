import type { CallContext } from '@/core/execute'
import { invalid } from '@/core/error'
import { validateCorpNum, validateMgtKey } from '@/core/validation'
import type { StatementItemCode } from './wire-types'


const ITEM_CODES = new Set(['121', '122', '123', '124', '125', '126'])

export async function request<T>(context: CallContext, corpNum: string, uri: string, userId?: string, method = 'GET', body?: unknown): Promise<T> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  return context.requestClient.requestJson<T>({
    corpNum,
    uri,
    userId,
    method,
    body: serializeRequestBody(body),
  })
}

export async function url(context: CallContext, corpNum: string, uri: string, userId?: string, method = 'GET', body?: unknown): Promise<string> {
  const response = await request<{ url: string }>(context, corpNum, uri, userId, method, body)
  return response.url
}

export function requiredText(value: unknown, message: string): asserts value is string {
  if (typeof value !== 'string' || value.trim().length === 0) throw invalid(message)
}

function serializeRequestBody(body: unknown): string | undefined {
  const propertyBag = body && typeof body === 'object' && 'propertyBag' in body ? body.propertyBag : undefined
  return JSON.stringify(body, function (this: unknown, _key, value: unknown) {
    // Custom form properties use empty strings to clear existing values.
    if (propertyBag !== undefined && this === propertyBag) return value
    return value === null || value === undefined || value === '' ? undefined : value
  })
}

export function validateItemCode(value: unknown): void {
  if (value === undefined || value === null || value === '') throw invalid('전자명세서 문서유형이 입력되지 않았습니다.')
  if ((typeof value !== 'string' && typeof value !== 'number') || !ITEM_CODES.has(String(value))) {
    throw invalid('전자명세서 문서유형이 올바르지 않습니다.')
  }
}

export function documentPath(itemCode: StatementItemCode, mgtKey: string): string {
  validateItemCode(itemCode)
  const error = validateMgtKey(mgtKey)
  if (error) throw error
  return `/Statement/${itemCode}/${encodeURIComponent(mgtKey)}`
}

export function validateStatement(statement: unknown): void {
  if (!statement || typeof statement !== 'object' || Array.isArray(statement)) throw invalid('명세서정보가 입력되지 않았습니다.')
}

export function validateKeys(keys: string[]): void {
  if (!Array.isArray(keys) || keys.length === 0) throw invalid('문서번호배열이 입력되지 않았습니다.')
  for (const key of keys) {
    const error = validateMgtKey(key)
    if (error) throw error
  }
}
