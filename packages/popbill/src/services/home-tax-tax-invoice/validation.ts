import type * as types from './types'
import { invalid as validationError } from '@/core/error'
import { isValidCalendarDate8 } from '@connextable/popbill-utils'
export function mapFilters(
  request: types.HomeTaxTaxInvoiceFiltersInput
): [string[] | undefined, string[] | undefined, string[] | undefined, string | undefined, string | undefined, string | undefined] {
  return [
    request.documentTypes,
    request.taxTypes,
    request.purposeTypes,
    request.taxRegistrationParty,
    request.hasTaxRegistrationId === undefined ? undefined : request.hasTaxRegistrationId ? '1' : '0',
    request.taxRegistrationIds?.join(','),
  ]
}
export function invalid(message: string, _method: string): never {
  throw validationError(message)
}
export function validateDateRange(startDate: string, endDate: string): void {
  for (const dateValue of [startDate, endDate]) {
    if (typeof dateValue !== 'string' || !/^\d{8}$/.test(dateValue)) invalid('수집일자는 yyyyMMdd 형식이어야 합니다.', 'requestCollection')
    if (!isValidCalendarDate8(dateValue)) invalid('유효한 수집일자가 아닙니다.', 'requestCollection')
  }
  if (startDate > endDate) invalid('startDate는 endDate 이후일 수 없습니다.', 'requestCollection')
}
