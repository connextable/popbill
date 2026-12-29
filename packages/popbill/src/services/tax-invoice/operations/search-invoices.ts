import * as responseMappers from '../mappers/response'
import * as taxInvoiceTypes from '../types'
import { isValidCalendarDate8 } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { validateCorpNum, validateSearchDate, validateSearchDateType, validateTaxInvoiceKeyType } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

const KOREA_TIME_ZONE = 'Asia/Seoul'
const SEARCH_STATE_CODE_PATTERN = /^\d[\d*][\d*]$/
const KOREA_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: KOREA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** 검색조건으로 문서를 조회합니다. */
export function searchInvoices(
  client: PopbillClient,
  request: DTO.SearchInvoicesInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceSearchResult> {
  return execute(client, options, 'taxInvoice.searchInvoices', ['member', '110'], async (context) => {
    const normalizedSearchRequest = normalizeSearchInvoicesRequest(request)
    const taxInvoiceApiResponse = await requestSearch(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      {
        dType: normalizedSearchRequest.searchDateType,
        startDate: normalizedSearchRequest.startDate,
        endDate: normalizedSearchRequest.endDate,
        state: normalizedSearchRequest.invoiceStateCodes,
        type: normalizedSearchRequest.invoiceTypeCodes,
        taxType: normalizedSearchRequest.taxationTypeCodes,
        lateOnly: normalizedSearchRequest.lateIssueOnly,
        order: normalizedSearchRequest.sortOrder,
        page: normalizedSearchRequest.pageNumber,
        perPage: normalizedSearchRequest.pageSize,
      },
      {
        taxRegIDType: normalizedSearchRequest.taxRegistrationIdentifierType,
        taxRegIDYN: normalizedSearchRequest.taxRegistrationIdentifierAvailability,
        taxRegID: normalizedSearchRequest.taxRegistrationIdentifier,
        qString: normalizedSearchRequest.queryText,
        interOPYN: normalizedSearchRequest.interoperabilityType,
        userId: context.userId,
        issueType: normalizedSearchRequest.issueTypeCodes,
        regType: normalizedSearchRequest.registrationTypeCodes,
        closeDownState: normalizedSearchRequest.closeDownStateCodes,
        mgtKey: normalizedSearchRequest.invoiceManagementKeyOrNationalTaxServiceConfirmationNumber,
      }
    )

    return responseMappers.mapTaxInvoiceSearchResult(taxInvoiceApiResponse)
  })
}

interface TaxinvoiceSearchBaseParams {
  dType: string
  startDate: string
  endDate: string
  state: string[]
  type: string[]
  taxType: string[]
  lateOnly: boolean | null
  order: string
  page: number
  perPage: number
}

async function requestSearch(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  base: TaxinvoiceSearchBaseParams,
  options: {
    taxRegIDType?: string
    taxRegIDYN?: string
    taxRegID?: string
    qString?: string
    interOPYN?: string
    userId: string
    issueType?: string[]
    regType?: string[]
    closeDownState?: taxInvoiceTypes.TaxInvoiceCloseDownStateCode[]
    mgtKey?: string
  }
): Promise<Spec.TaxInvoiceSearchApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const keyTypeError = validateTaxInvoiceKeyType(keyType)
  if (keyTypeError) {
    throw keyTypeError
  }

  const dTypeError = validateSearchDateType(base.dType)
  if (dTypeError) {
    throw dTypeError
  }

  const startDateError = validateSearchDate(base.startDate, '시작일자가 입력되지 않았습니다.', '시작일자 유형이 올바르지 않습니다.')
  if (startDateError) {
    throw startDateError
  }

  const endDateError = validateSearchDate(base.endDate, '종료일자가 입력되지 않았습니다.', '종료일자 유형이 올바르지 않습니다.')
  if (endDateError) {
    throw endDateError
  }

  const searchParams = new URLSearchParams({
    DType: base.dType,
    SDate: base.startDate,
    EDate: base.endDate,
  })

  if (base.state.length > 0) {
    searchParams.set('State', base.state.toString())
  }

  if (base.type.length > 0) {
    searchParams.set('Type', base.type.toString())
  }

  if (base.taxType.length > 0) {
    searchParams.set('TaxType', base.taxType.toString())
  }

  if (options.issueType && options.issueType.length > 0) {
    searchParams.set('IssueType', options.issueType.toString())
  }

  if (options.regType && options.regType.length > 0) {
    searchParams.set('RegType', options.regType.toString())
  }

  if (options.closeDownState && options.closeDownState.length > 0) {
    searchParams.set('CloseDownState', options.closeDownState.toString())
  }

  if (base.lateOnly !== null) {
    searchParams.set('LateOnly', base.lateOnly ? '1' : '0')
  }

  if (options.qString) {
    searchParams.set('QString', options.qString)
  }

  if (options.mgtKey) {
    searchParams.set('MgtKey', options.mgtKey)
  }

  if (base.order) {
    searchParams.set('Order', base.order)
  }

  searchParams.set('Page', String(base.page))
  searchParams.set('PerPage', String(base.perPage))

  if (options.taxRegIDType) {
    searchParams.set('TaxRegIDType', options.taxRegIDType)
  }

  if (options.taxRegIDYN) {
    searchParams.set('TaxRegIDYN', options.taxRegIDYN)
  }

  if (options.taxRegID) {
    searchParams.set('TaxRegID', options.taxRegID)
  }

  if (options.interOPYN) {
    searchParams.set('InterOPYN', options.interOPYN)
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceSearchApiResponse>({
    uri: `/Taxinvoice/${keyType}?${searchParams.toString()}`,
    corpNum,
    userId: options.userId,
    method: 'GET',
  })
}

interface NormalizedSearchInvoicesRequest {
  searchDateType: taxInvoiceTypes.TaxInvoiceDateType
  startDate: string
  endDate: string
  invoiceStateCodes: taxInvoiceTypes.TaxInvoiceSearchStateCode[]
  invoiceTypeCodes: taxInvoiceTypes.TaxInvoiceSearchInvoiceTypeCode[]
  taxationTypeCodes: taxInvoiceTypes.TaxInvoiceSearchTaxationTypeCode[]
  lateIssueOnly: boolean | null
  taxRegistrationIdentifierType?: taxInvoiceTypes.TaxInvoiceSearchTaxRegistrationIdentifierType
  taxRegistrationIdentifierAvailability?: taxInvoiceTypes.TaxInvoiceSearchTaxRegistrationIdentifierAvailability
  taxRegistrationIdentifier?: string
  interoperabilityType?: taxInvoiceTypes.TaxInvoiceSearchInteroperabilityType
  issueTypeCodes?: taxInvoiceTypes.TaxInvoiceSearchIssueTypeCode[]
  registrationTypeCodes?: taxInvoiceTypes.TaxInvoiceSearchRegistrationTypeCode[]
  closeDownStateCodes?: taxInvoiceTypes.TaxInvoiceCloseDownStateCode[]
  invoiceManagementKeyOrNationalTaxServiceConfirmationNumber?: string
  queryText?: string
  sortOrder: taxInvoiceTypes.TaxInvoiceSortOrder
  pageNumber: number
  pageSize: number
}
function normalizeSearchInvoicesRequest(request: taxInvoiceTypes.SearchInvoicesInput): NormalizedSearchInvoicesRequest {
  return {
    searchDateType: normalizeCodeValue(request.searchDateType, Object.values(taxInvoiceTypes.TaxInvoiceDateType), 'searchDateType'),
    startDate: normalizeSearchDateInput(request.startDate, 'startDate'),
    endDate: normalizeSearchDateInput(request.endDate, 'endDate'),
    invoiceStateCodes: normalizeSearchStateCodes(request.invoiceStateCodes),
    invoiceTypeCodes: normalizeCodeArray(
      request.invoiceTypeCodes,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchInvoiceTypeCodes),
      'invoiceTypeCodes'
    ),
    taxationTypeCodes: normalizeCodeArray(
      request.taxationTypeCodes,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchTaxationTypeCodes),
      'taxationTypeCodes'
    ),
    lateIssueOnly: request.lateIssueOnly,
    taxRegistrationIdentifierType: normalizeOptionalCodeValue(
      request.taxRegistrationIdentifierType,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchTaxRegistrationIdentifierTypes),
      'taxRegistrationIdentifierType'
    ),
    taxRegistrationIdentifierAvailability: normalizeOptionalCodeValue(
      request.taxRegistrationIdentifierAvailability,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchTaxRegistrationIdentifierAvailabilities),
      'taxRegistrationIdentifierAvailability'
    ),
    taxRegistrationIdentifier: request.taxRegistrationIdentifier,
    interoperabilityType: normalizeOptionalCodeValue(
      request.interoperabilityType,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchInteroperabilityTypes),
      'interoperabilityType'
    ),
    issueTypeCodes: normalizeOptionalCodeArray(
      request.issueTypeCodes,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchIssueTypeCodes),
      'issueTypeCodes'
    ),
    registrationTypeCodes: normalizeOptionalCodeArray(
      request.registrationTypeCodes,
      Object.values(taxInvoiceTypes.TaxInvoiceSearchRegistrationTypeCodes),
      'registrationTypeCodes'
    ),
    closeDownStateCodes: normalizeOptionalCodeArray(
      request.closeDownStateCodes,
      Object.values(taxInvoiceTypes.TaxInvoiceCloseDownStateCodes),
      'closeDownStateCodes'
    ),
    invoiceManagementKeyOrNationalTaxServiceConfirmationNumber: request.invoiceManagementKeyOrNationalTaxServiceConfirmationNumber,
    queryText: request.queryText,
    sortOrder: normalizeCodeValue(request.sortOrder, Object.values(taxInvoiceTypes.TaxInvoiceSortOrder), 'sortOrder'),
    pageNumber: request.pageNumber,
    pageSize: request.pageSize,
  }
}
function normalizeSearchStateCodes(searchStateCodes: unknown): taxInvoiceTypes.TaxInvoiceSearchStateCode[] {
  if (!Array.isArray(searchStateCodes)) {
    throw invalid('invoiceStateCodes는 배열이어야 해.')
  }

  return searchStateCodes.map((searchStateCode, index) => {
    if (typeof searchStateCode !== 'string' || !SEARCH_STATE_CODE_PATTERN.test(searchStateCode)) {
      throw invalid(`invoiceStateCodes[${index}]에 유효하지 않은 상태코드가 있어. 허용 패턴: 숫자 3자리 또는 2/3자리 와일드카드 (예: 300, 3**, 60*)`)
    }

    return searchStateCode
  })
}
function normalizeSearchDateInput(dateInput: taxInvoiceTypes.TaxInvoiceDateInput, fieldName: string): string {
  if (dateInput instanceof Date) {
    if (!Number.isFinite(dateInput.getTime())) {
      throw invalid(`${fieldName}는 유효한 Date여야 해.`)
    }

    return formatDateToKoreaDateString(dateInput)
  }

  if (typeof dateInput !== 'string') {
    throw invalid(`${fieldName}는 yyyyMMdd 문자열 또는 Date여야 해.`)
  }

  const normalizedDateInput = dateInput.trim()
  if (!isValidCalendarDate8(normalizedDateInput)) {
    throw invalid(`${fieldName}는 yyyyMMdd 형식의 유효한 날짜여야 해.`)
  }

  return normalizedDateInput
}
function formatDateToKoreaDateString(date: Date): string {
  let year = ''
  let month = ''
  let day = ''

  for (const datePart of KOREA_DATE_FORMATTER.formatToParts(date)) {
    if (datePart.type === 'year') {
      year = datePart.value
      continue
    }

    if (datePart.type === 'month') {
      month = datePart.value
      continue
    }

    if (datePart.type === 'day') {
      day = datePart.value
    }
  }

  return `${year}${month}${day}`
}
function normalizeOptionalCodeValue<T extends string | number>(codeValue: unknown, allowedValues: readonly T[], fieldName: string): T | undefined {
  if (codeValue === undefined) {
    return undefined
  }

  return normalizeCodeValue(codeValue, allowedValues, fieldName)
}
function normalizeOptionalCodeArray<T extends string | number>(codeValues: unknown, allowedValues: readonly T[], fieldName: string): T[] | undefined {
  if (codeValues === undefined) {
    return undefined
  }

  return normalizeCodeArray(codeValues, allowedValues, fieldName)
}
function normalizeCodeArray<T extends string | number>(codeValues: unknown, allowedValues: readonly T[], fieldName: string): T[] {
  if (!Array.isArray(codeValues)) {
    throw invalid(`${fieldName}는 배열이어야 해.`)
  }

  return codeValues.map((codeValue, index) => normalizeCodeValue(codeValue, allowedValues, `${fieldName}[${index}]`))
}
function normalizeCodeValue<T extends string | number>(codeValue: unknown, allowedValues: readonly T[], fieldName: string): T {
  for (const allowedValue of allowedValues) {
    if (codeValue === allowedValue) {
      return allowedValue
    }
  }

  throw invalid(
    `${fieldName}에 유효하지 않은 값이 있어. 허용값: ${allowedValues.map((allowedValue) => String(allowedValue)).join(', ')} (입력값: ${String(codeValue)})`
  )
}
