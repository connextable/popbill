import type { CallContext } from '@/core/execute'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { validateCorpNum } from '@/core/validation'

export function required(value: unknown, message: string): asserts value is string {
  if (typeof value !== 'string' || value.trim().length === 0) throw invalid(message)
}
export async function request<T>(context: CallContext, corpNum: string, uri: string, userId?: string, method = 'GET', body?: unknown): Promise<T> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  return context.requestClient.requestJson<T>({
    corpNum,
    uri,
    userId,
    method,
    body: body === undefined ? undefined : stringifyWithoutEmptyValues(body),
  })
}
export async function url(context: CallContext, corpNum: string, uri: string, userId?: string): Promise<string> {
  return (await request<Spec.KakaoUrlApiResponse>(context, corpNum, uri, userId)).url
}
export function identifier(value: string, message: string): string {
  required(value, message)
  return encodeURIComponent(value)
}
