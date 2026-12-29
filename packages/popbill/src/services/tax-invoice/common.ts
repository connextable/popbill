import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { validateCorpNum, validateTaxInvoiceKeyType, validateMgtKey, validateTaxinvoiceTogo } from './validation'
export function validateRequiredTaxinvoiceInputs(corpNum: string, keyType: Spec.TaxInvoiceMgtKeyType, mgtKey?: unknown): void {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const keyTypeError = validateTaxInvoiceKeyType(keyType)
  if (keyTypeError) {
    throw keyTypeError
  }

  if (arguments.length >= 3) {
    const mgtKeyError = validateMgtKey(mgtKey)
    if (mgtKeyError) {
      throw mgtKeyError
    }
  }
}

export function validateTaxinvoiceKeyTypeAllowed(
  keyType: Spec.TaxInvoiceMgtKeyType,
  allowed: readonly Spec.TaxInvoiceMgtKeyType[],
  message = '문서번호유형이 올바르지 않습니다.'
): void {
  if (allowed.includes(keyType)) {
    return
  }

  throw invalid(message)
}

export function encodePathSegment(value: string): string {
  return encodeURIComponent(value)
}

export function validateGetUrlInputs(corpNum: string, togo: Spec.TaxInvoiceGetUrlTogo): void {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const togoError = validateTaxinvoiceTogo(togo)
  if (togoError) {
    throw togoError
  }
}
