import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 세금계산서 서비스 과금정보를 조회합니다. */
export function getChargeInfo(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceChargeInfo> {
  return execute(client, options, 'taxInvoice.getChargeInfo', ['member', '110'], async (context) => {
    const response = await requestGetChargeInfo(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceChargeInfo(response)
  })
}

async function requestGetChargeInfo(context: CallContext, corpNum: string, userId: string): Promise<Spec.TaxInvoiceGetChargeInfoApiResponse> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  return context.requestClient.requestJson<Spec.TaxInvoiceGetChargeInfoApiResponse>({ uri: '/Taxinvoice/ChargeInfo', corpNum, userId, method: 'GET' })
}
