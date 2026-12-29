import type { CallContext } from '@/core/execute'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { validateCorpNum } from '@/core/validation'

export function requiredText(value: unknown, message: string): asserts value is string {
  if (typeof value !== 'string' || value.trim().length === 0) throw invalid(message)
}
export function validateBusinessNumber(corpNum: string): void {
  const error = validateCorpNum(corpNum)
  if (error) throw error
}
export async function request<T>(context: CallContext, corpNum: string, uri: string, userId?: string, method = 'GET', body?: unknown): Promise<T> {
  validateBusinessNumber(corpNum)
  return context.requestClient.requestJson<T>({
    corpNum,
    uri,
    userId,
    method,
    body: body === undefined ? undefined : stringifyWithoutEmptyValues(body),
  })
}
export async function url(context: CallContext, corpNum: string, uri: string, userId?: string): Promise<string> {
  return (await request<Spec.FaxUrlApiResponse>(context, corpNum, uri, userId)).url
}
export function numberPath(prefix: string, number: string, missingMessage: string): string {
  requiredText(number, missingMessage)
  return `${prefix}${encodeURIComponent(number)}`
}
export function receiveNumberType(value: string | null | undefined): Spec.FaxReceiveNumberType {
  if (value === undefined || value === null || value === '') return '일반'
  if (value !== '일반' && value !== '지능') throw invalid('수신번호 유형이 올바르지 않습니다.')
  return value
}
