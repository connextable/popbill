export type * from './response'

export const HomeTaxTaxInvoiceDirection = { Sales: 'SELL', Purchases: 'BUY', Trustee: 'TRUSTEE' } as const
export type HomeTaxTaxInvoiceDirection = (typeof HomeTaxTaxInvoiceDirection)[keyof typeof HomeTaxTaxInvoiceDirection] | (string & {})
export const HomeTaxTaxInvoiceSearchDateType = { Written: 'W', Issued: 'I', Sent: 'S' } as const
export type HomeTaxTaxInvoiceSearchDateType = (typeof HomeTaxTaxInvoiceSearchDateType)[keyof typeof HomeTaxTaxInvoiceSearchDateType] | (string & {})
export const HomeTaxTaxInvoiceJobStateCodes = { Waiting: 1, Processing: 2, Completed: 3 } as const
export interface HomeTaxTaxInvoiceBusinessInput {
  businessNumber: string
}
export interface RequestHomeTaxTaxInvoiceCollectionInput extends HomeTaxTaxInvoiceBusinessInput {
  /** yyyyMMdd 형식, 최대 3개월 단위로 요청합니다. */
  startDate: string
  endDate: string
  invoiceDirection: HomeTaxTaxInvoiceDirection
  searchDateType: HomeTaxTaxInvoiceSearchDateType
}
export interface HomeTaxTaxInvoiceJobInput extends HomeTaxTaxInvoiceBusinessInput {
  jobId: string
}
export interface HomeTaxTaxInvoiceFiltersInput extends HomeTaxTaxInvoiceJobInput {
  documentTypes?: ('N' | 'M' | (string & {}))[]
  taxTypes?: ('T' | 'N' | 'Z' | (string & {}))[]
  purposeTypes?: ('R' | 'C' | 'N' | (string & {}))[]
  taxRegistrationParty?: 'S' | 'B' | 'T' | (string & {})
  hasTaxRegistrationId?: boolean
  /** 여러 종사업장번호는 쉼표로 구분합니다. 선행 0을 보존합니다. */
  taxRegistrationIds?: string[]
  queryText?: string
}
export interface SearchHomeTaxTaxInvoicesInput extends HomeTaxTaxInvoiceFiltersInput {
  sortOrder?: 'D' | 'A' | (string & {})
  /** 기본값 1 */
  pageNumber?: number
  /** 기본값 500. 페이지당 상한은 팝빌 서버에서 검증합니다. */
  pageSize?: number
}
export interface HomeTaxTaxInvoiceDocumentInput extends HomeTaxTaxInvoiceBusinessInput {
  confirmationNumber: string
}
export interface RegisterHomeTaxTaxInvoiceDepartmentUserInput extends HomeTaxTaxInvoiceBusinessInput {
  departmentUserId: string
  departmentPassword: string
  /** 대표자 주민번호 앞 7자리. 홈택스 2차인증 해제 시 생략합니다. */
  identityNumber?: string | null
}
