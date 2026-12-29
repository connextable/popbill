import { TaxInvoiceStatementItemCodes, TaxInvoiceEmailTypes } from './types'
import { invalid } from '@/core/error'

export function normalizeStatementItemCode(input: unknown) {
  const value = Object.values(TaxInvoiceStatementItemCodes).find((code) => code === input)
  if (value === undefined) throw invalid('statementItemCode가 올바르지 않습니다.')
  return value
}
export function normalizeEmailType(input: unknown) {
  const value = Object.values(TaxInvoiceEmailTypes).find((code) => code === input)
  if (value === undefined) throw invalid('emailType이 올바르지 않습니다.')
  return value
}
