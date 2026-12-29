import type { CallContext } from '@/core/execute'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { validateCorpNum } from '@/core/validation'
import type * as Spec from '@connextable/popbill-spec'

export function required(value: unknown, message: string): asserts value is string {
  if (typeof value !== 'string' || value.trim() === '') throw invalid(message)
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
  return (await request<Spec.MessageUrlApiResponse>(context, corpNum, uri, userId)).url
}
