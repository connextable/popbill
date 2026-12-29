import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 국세청 전송설정을 조회합니다. */
export function getSendToNTSSettings(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceSendToNationalTaxServiceSetting> {
  return execute(client, options, 'taxInvoice.getSendToNTSSettings', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetSendToNtsConfig(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceSendToNationalTaxServiceSetting(taxInvoiceApiResponse)
  })
}

async function requestGetSendToNtsConfig(
  context: CallContext,
  corpNum: string,
  userId: string
): Promise<Spec.TaxInvoiceGetSendToNTSConfigApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceGetSendToNTSConfigApiResponse>({
    uri: '/Taxinvoice/SendToNTSConfig',
    corpNum,
    userId,
    method: 'GET',
  })
}
