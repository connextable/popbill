import * as responseMappers from '../mappers/response'
import { validateCorpNum, validateItemKey, validateMgtKey, validateTaxInvoiceKeyType } from '../validation'
import { encodePathSegment } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서번호를 할당합니다. */
export function assignInvoiceManagementKey(
  client: PopbillClient,
  request: DTO.AssignInvoiceManagementKeyInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.assignInvoiceManagementKey', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestAssignMgtKey(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.itemKey,
      request.invoiceManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestAssignMgtKey(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  itemKey: string,
  mgtKey: string,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const keyTypeError = validateTaxInvoiceKeyType(keyType)
  if (keyTypeError) {
    throw keyTypeError
  }

  const itemKeyError = validateItemKey(itemKey)
  if (itemKeyError) {
    throw itemKeyError
  }

  const mgtKeyError = validateMgtKey(mgtKey)
  if (mgtKeyError) {
    throw mgtKeyError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: `/Taxinvoice/${encodePathSegment(itemKey)}/${keyType}`,
    corpNum,
    userId,
    method: 'POST',
    body: `MgtKey=${encodeURIComponent(mgtKey)}`,
    contentType: 'application/x-www-form-urlencoded; charset=utf-8',
  })
}
