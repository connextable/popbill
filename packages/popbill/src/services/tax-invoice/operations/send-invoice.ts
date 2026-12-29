import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 발행예정 문서를 전송합니다. 공식 SDK에 남아 있는 레거시 동작입니다. */
export function sendInvoice(
  client: PopbillClient,
  request: DTO.SendInvoiceInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.sendInvoice', ['member', '110'], async (context) => {
    const response = await requestSend(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      request.historyMemo ?? '',
      request.emailSubject ?? '',
      context.userId
    )
    return responseMappers.mapTaxInvoiceOperationResult(response)
  })
}

async function requestSend(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  memo: string,
  emailSubject: string,
  userId: string
): Promise<Spec.TaxInvoiceSendApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)
  return context.requestClient.requestJson<Spec.TaxInvoiceSendApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}`,
    corpNum,
    userId,
    method: 'SEND',
    body: stringifyWithoutEmptyValues({ memo, emailSubject }),
  })
}
