import type { CallContext } from '@/core/execute'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { validateCorpNum, validateSearchDate } from '@/core/validation'

export function required(value: unknown, message: string): void {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) throw invalid(message)
}
export function validateBusiness(corpNum: string): void {
  const error = validateCorpNum(corpNum)
  if (error) throw error
}
export function query(values: Record<string, string | number | undefined>): string {
  return Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join('&')
}
export async function request<T>(
  context: CallContext,
  corpNum: string | undefined,
  uri: string,
  userId?: string,
  method = 'GET',
  body?: unknown
): Promise<T> {
  if (corpNum !== undefined) validateBusiness(corpNum)
  return context.requestClient.requestJson<T>({
    corpNum,
    uri,
    userId,
    method,
    body: body === undefined ? undefined : stringifyWithoutEmptyValues(body),
  })
}
export async function url(context: CallContext, corpNum: string, toGo: string, userId?: string): Promise<string> {
  required(toGo, '접근메뉴가 입력되지 않았습니다.')
  return (await request<{ url: string }>(context, corpNum, `/Member?TG=${encodeURIComponent(toGo)}`, userId)).url
}
export function validateDates(startDate: string, endDate: string): void {
  const startError = validateSearchDate(startDate, '조회 시작일자가 입력되지 않았습니다.', '조회 시작일자 형식이 유효하지 않습니다.')
  if (startError) throw startError
  const endError = validateSearchDate(endDate, '조회 종료일자가 입력되지 않았습니다.', '조회 종료일자 형식이 유효하지 않습니다.')
  if (endError) throw endError
}
