import type { CashbillApprovalDocumentInput, CashbillCancellationReason, CashbillDocumentInput, CashbillPaymentInput } from './document'
export * from './document'
export type * from './response'

export const CashbillDateType = { Registered: 'R', Transacted: 'T', Issued: 'I' } as const
export type CashbillDateType = (typeof CashbillDateType)[keyof typeof CashbillDateType]
export const CashbillSortOrder = { Ascending: 'A', Descending: 'D' } as const
export type CashbillSortOrder = (typeof CashbillSortOrder)[keyof typeof CashbillSortOrder]
export const CashbillBoxScopes = { TemporaryDocumentBox: 'TBOX', IssuedDocumentBox: 'PBOX', CreateDocument: 'WRITE' } as const
export type CashbillBoxScope = (typeof CashbillBoxScopes)[keyof typeof CashbillBoxScopes]

export interface CashbillBusinessRequest {
  businessNumber: string
}
export interface CashbillDocumentRequest extends CashbillBusinessRequest {
  managementKey: string
}

export type CashbillCancellationAmounts =
  | { partialCancellation?: false; payment?: never }
  | { partialCancellation: true; payment: CashbillPaymentInput }
export interface IssueCashbillImmediatelyInput extends RegisterCashbillInput {
  document: CashbillApprovalDocumentInput
  historyMemo?: string
  emailSubject?: string
}
export type RevokeCashbillInput = CashbillDocumentRequest &
  CashbillCancellationAmounts & {
    originalConfirmationNumber: string
    originalTransactionDate: string
    sendTextMessage?: boolean
    historyMemo?: string
    emailSubject?: string
    transactedAt?: string
    cancellationReason?: CashbillCancellationReason
  }
export interface SubmitCashbillsInput extends CashbillBusinessRequest {
  submissionIdentifier: string
  documents: CashbillApprovalDocumentInput[]
  historyMemo?: string
  emailSubject?: string
}
export interface GetCashbillBulkResultInput extends CashbillBusinessRequest {
  submissionIdentifier: string
}
export interface RegisterCashbillInput extends CashbillBusinessRequest {
  document: CashbillDocumentInput
}
export type RegisterCashbillRevocationInput = CashbillDocumentRequest &
  CashbillCancellationAmounts & {
    originalConfirmationNumber: string
    originalTransactionDate: string
    sendTextMessage?: boolean
    cancellationReason?: CashbillCancellationReason
  }
export interface UpdateCashbillInput extends RegisterCashbillInput {
  managementKey: string
}
export interface IssueCashbillInput extends CashbillDocumentRequest {
  historyMemo?: string
}
export type CancelIssuedCashbillInput = IssueCashbillInput
export type DeleteCashbillInput = CashbillDocumentRequest
export type GetCashbillInfoInput = CashbillDocumentRequest
export interface GetCashbillsInfoInput extends CashbillBusinessRequest {
  managementKeys: string[]
}
export type GetCashbillDetailInfoInput = CashbillDocumentRequest
export type CheckCashbillManagementKeyInUseInput = CashbillDocumentRequest

export interface SearchCashbillsInput extends CashbillBusinessRequest {
  searchDateType: CashbillDateType
  startDate: string
  endDate: string
  stateCodes?: string[]
  transactionTypes?: ('N' | 'C')[]
  usageTypes?: ('P' | 'C')[]
  tradeOptions?: ('N' | 'B' | 'T')[]
  taxTypes?: ('T' | 'N')[]
  merchantTaxRegistrationIdentifiers?: string[]
  queryText?: string
  sortOrder?: CashbillSortOrder
  pageNumber?: number
  pageSize?: number
}
export type GetCashbillLogsInput = CashbillDocumentRequest

export interface GetCashbillBoxURLInput extends CashbillBusinessRequest {
  cashbillBoxScope: CashbillBoxScope
}
export type GetCashbillPopupURLInput = CashbillDocumentRequest
export type GetCashbillViewURLInput = CashbillDocumentRequest
export type GetCashbillPrintURLInput = CashbillDocumentRequest
export type GetReceiverCashbillPrintURLInput = CashbillDocumentRequest
export type GetBulkCashbillPrintURLInput = GetCashbillsInfoInput
export type GetCashbillMailURLInput = CashbillDocumentRequest
export type GetCashbillPDFURLInput = CashbillDocumentRequest
export type DownloadCashbillPDFInput = CashbillDocumentRequest
export interface ResendCashbillEmailInput extends CashbillDocumentRequest {
  receiverEmailAddress: string
}
export interface ResendCashbillSMSInput extends ResendCashbillFAXInput {
  messageBody: string
}
export interface ResendCashbillFAXInput extends CashbillDocumentRequest {
  senderPhoneNumber: string
  receiverPhoneNumber: string
}
export interface AssignCashbillManagementKeyInput extends CashbillDocumentRequest {
  itemKey: string
}
export type GetCashbillEmailSendSettingsInput = CashbillBusinessRequest
export interface UpdateCashbillEmailSendSettingsInput extends CashbillBusinessRequest {
  emailTypeCode: 'CSH_ISSUE'
  sendEnabled: boolean
}
export type GetCashbillChargeInfoInput = CashbillBusinessRequest
export type GetCashbillUnitCostInput = CashbillBusinessRequest
