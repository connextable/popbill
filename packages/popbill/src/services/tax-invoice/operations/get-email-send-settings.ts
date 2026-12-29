import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 이메일 발송설정을 조회합니다. */
export function getEmailSendSettings(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceEmailSendSetting[]> {
  return execute(client, options, 'taxInvoice.getEmailSendSettings', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestListEmailConfig(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceEmailSendSettings(taxInvoiceApiResponse)
  })
}

async function requestListEmailConfig(context: CallContext, corpNum: string, userId: string): Promise<Spec.TaxInvoiceListEmailConfigApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceListEmailConfigApiResponse>({
    uri: '/Taxinvoice/EmailSendConfig',
    corpNum,
    userId,
    method: 'GET',
  })
}
