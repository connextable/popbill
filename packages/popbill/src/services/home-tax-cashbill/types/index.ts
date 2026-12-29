export type * from './response'

export const HomeTaxCashbillDirection = { Sales: 'SELL', Purchases: 'BUY' } as const
export type HomeTaxCashbillDirection = (typeof HomeTaxCashbillDirection)[keyof typeof HomeTaxCashbillDirection] | (string & {})
export const HomeTaxCashbillTradeType = { Approved: 'N', Cancelled: 'C' } as const
export type HomeTaxCashbillTradeType = (typeof HomeTaxCashbillTradeType)[keyof typeof HomeTaxCashbillTradeType] | (string & {})
export const HomeTaxCashbillTradeUsage = { IncomeDeduction: 'P', ExpenseProof: 'C' } as const
export type HomeTaxCashbillTradeUsage = (typeof HomeTaxCashbillTradeUsage)[keyof typeof HomeTaxCashbillTradeUsage] | (string & {})
export const HomeTaxCashbillSortOrder = { Ascending: 'A', Descending: 'D' } as const
export type HomeTaxCashbillSortOrder = (typeof HomeTaxCashbillSortOrder)[keyof typeof HomeTaxCashbillSortOrder] | (string & {})

export interface HomeTaxCashbillBusinessInput {
  businessNumber: string
}
export interface RequestHomeTaxCashbillCollectionInput extends HomeTaxCashbillBusinessInput {
  /** yyyyMMdd, 한 번에 최대 3개월. JobID는 요청 시점부터 1시간 유효합니다. */
  startDate: string
  endDate: string
  receiptDirection: HomeTaxCashbillDirection
}
export interface HomeTaxCashbillJobInput extends HomeTaxCashbillBusinessInput {
  jobId: string
}
export interface HomeTaxCashbillFilterInput extends HomeTaxCashbillJobInput {
  tradeTypes?: HomeTaxCashbillTradeType[]
  tradeUsages?: HomeTaxCashbillTradeUsage[]
}
export interface SearchHomeTaxCashbillsInput extends HomeTaxCashbillFilterInput {
  /** @default D */
  sortOrder?: HomeTaxCashbillSortOrder
  /** @default 1 */
  pageNumber?: number
  /** @default 500 */
  pageSize?: number
}
export interface RegisterHomeTaxCashbillDepartmentUserInput extends HomeTaxCashbillBusinessInput {
  departmentUserId: string
  departmentUserPassword: string
  /** 홈택스 2차인증 설정 시 대표자 주민번호 앞 7자리, 해제된 경우 생략합니다. */
  representativeIdentityPrefix?: string | null
}
