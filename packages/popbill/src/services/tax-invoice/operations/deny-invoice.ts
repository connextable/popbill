import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 공식 SDK의 레거시 거부 동작을 요청합니다. 처리 가능한 문서 상태는 서버가 판단합니다. */
export function denyInvoice(
  client: PopbillClient,
  request: DTO.DenyInvoiceInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.denyInvoice', ['member', '110'], async (context) => {
    const response = await requestDeny(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      request.historyMemo ?? '',
      context.userId
    )
    return responseMappers.mapTaxInvoiceOperationResult(response)
  })
}

async function requestDeny(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  memo: string,
  userId: string
): Promise<Spec.TaxInvoiceDenyApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)
  return context.requestClient.requestJson<Spec.TaxInvoiceDenyApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}`,
    corpNum,
    userId,
    method: 'DENY',
    body: stringifyWithoutEmptyValues({ memo }),
  })
}
