import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { encodePathSegment, validateRequiredTaxinvoiceInputs, validateTaxinvoiceKeyTypeAllowed } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 역발행 요청을 거부합니다. */
export function refuseReverseIssueRequest(
  client: PopbillClient,
  request: DTO.RefuseReverseIssueRequestInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.refuseReverseIssueRequest', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestRefuse(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      request.historyMemo,
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestRefuse(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  memo: string,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)
  validateTaxinvoiceKeyTypeAllowed(keyType, ['SELL'])

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}`,
    corpNum,
    userId,
    method: 'REFUSE',
    body: stringifyWithoutEmptyValues({ memo }),
  })
}
