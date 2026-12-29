import type { StatementDocumentInput, StatementItemCode } from './document'

export * from './document'
export type * from './response'

export const StatementDateType = { Registered: 'R', Written: 'W', Issued: 'I' } as const
export type StatementDateType = (typeof StatementDateType)[keyof typeof StatementDateType]
export const StatementSortOrder = { Descending: 'D', Ascending: 'A' } as const
export type StatementSortOrder = (typeof StatementSortOrder)[keyof typeof StatementSortOrder]
/** 전자명세서 문서함입니다. SWBOX는 발행 문서함입니다. */
export const StatementBoxScopes = {
  TemporaryDocumentBox: 'TBOX',
  IssuedDocumentBox: 'SWBOX',
} as const
export type StatementBoxScope = (typeof StatementBoxScopes)[keyof typeof StatementBoxScopes]
export const StatementStateCodes = { Registered: 100, Issued: 300, Cancelled: 500 } as const
export const StatementEmailTypes = {
  Issue: 'SMT_ISSUE',
  Accept: 'SMT_ACCEPT',
  Deny: 'SMT_DENY',
  Cancel: 'SMT_CANCEL',
  CancelIssue: 'SMT_CANCEL_ISSUE',
} as const
export type StatementEmailType = (typeof StatementEmailTypes)[keyof typeof StatementEmailTypes]

export interface StatementBusinessRequest {
  businessNumber: string
}

export interface StatementTypeRequest extends StatementBusinessRequest {
  documentTypeCode: StatementItemCode
}

export interface StatementDocumentRequest extends StatementTypeRequest {
  managementKey: string
}

export interface IssueStatementImmediatelyInput extends RegisterStatementInput {
  historyMemo?: string
  emailSubject?: string
}

export interface RegisterStatementInput extends StatementBusinessRequest {
  document: StatementDocumentInput
}

export interface UpdateStatementInput extends StatementDocumentRequest {
  document: StatementDocumentInput
}

export interface IssueStatementInput extends StatementDocumentRequest {
  historyMemo?: string
  emailSubject?: string
}

export interface CancelIssuedStatementInput extends StatementDocumentRequest {
  historyMemo?: string
}

export type DeleteStatementInput = StatementDocumentRequest
export type GetStatementInfoInput = StatementDocumentRequest

export interface GetStatementsInfoInput extends StatementTypeRequest {
  managementKeys: string[]
}
export type GetStatementDetailInfoInput = StatementDocumentRequest
export type CheckStatementManagementKeyInUseInput = StatementDocumentRequest

export interface SearchStatementsInput extends StatementBusinessRequest {
  searchDateType: StatementDateType
  /** 검색일자는 yyyyMMdd 형식입니다. 조회 기간은 최대 6개월입니다. */
  startDate: string
  endDate: string
  stateCodes?: string[]
  documentTypeCodes?: StatementItemCode[]
  queryText?: string
  sortOrder?: StatementSortOrder
  /** @default 1 */
  pageNumber?: number
  /** @default 100 */
  pageSize?: number
}
export type GetStatementLogsInput = StatementDocumentRequest

export interface GetStatementBoxURLInput extends StatementBusinessRequest {
  statementBoxScope: StatementBoxScope
}

export type GetStatementPopupURLInput = StatementDocumentRequest
export type GetStatementViewURLInput = StatementDocumentRequest
export type GetSenderStatementPrintURLInput = StatementDocumentRequest
export type GetReceiverStatementPrintURLInput = StatementDocumentRequest
export type GetBulkStatementPrintURLInput = GetStatementsInfoInput
export type GetStatementMailURLInput = StatementDocumentRequest
export type GetStatementSealAndAttachmentRegistrationURLInput = StatementBusinessRequest

export interface AttachStatementFileFromPathInput extends StatementDocumentRequest {
  filePath: string
  displayName: string
}

export interface AttachStatementFileFromBinaryInput extends StatementDocumentRequest {
  fileName: string
  fileData: Buffer
}

export interface DeleteStatementAttachedFileInput extends StatementDocumentRequest {
  fileIdentifier: string
}

export type GetStatementAttachedFilesInput = StatementDocumentRequest

export interface ResendStatementEmailInput extends StatementDocumentRequest {
  receiverEmailAddress: string
}

export interface ResendStatementSMSInput extends ResendStatementFAXInput {
  /** 필수 문자 본문입니다. 90바이트를 초과하는 부분은 팝빌에서 삭제합니다. */
  messageBody: string
}

export interface ResendStatementFAXInput extends StatementDocumentRequest {
  senderPhoneNumber: string
  receiverPhoneNumber: string
}

/** 저장 없이 문서 내용을 팩스로 전송합니다. */
export interface SendStatementFAXInput extends RegisterStatementInput {
  senderPhoneNumber: string
  receiverPhoneNumber: string
}

export interface AttachStatementInput extends StatementDocumentRequest {
  attachedDocumentTypeCode: StatementItemCode
  attachedManagementKey: string
}

export type DetachStatementInput = AttachStatementInput
export type GetStatementEmailSendSettingsInput = StatementBusinessRequest

export interface UpdateStatementEmailSendSettingsInput extends StatementBusinessRequest {
  emailTypeCode: StatementEmailType
  sendEnabled: boolean
}

export type GetStatementChargeInfoInput = StatementTypeRequest
export type GetStatementUnitCostInput = StatementTypeRequest
