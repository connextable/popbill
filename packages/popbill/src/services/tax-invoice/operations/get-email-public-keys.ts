import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** ASP사업자 유통메일 공개키 응답을 조회합니다. 공개되지 않은 응답 구조는 원문으로 보존합니다. */
export function getEmailPublicKeys(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceEmailPublicKeys> {
  return execute(client, options, 'taxInvoice.getEmailPublicKeys', ['member', '110'], async (context) => {
    const response = await requestGetEmailPublicKeys(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceEmailPublicKeys(response)
  })
}

async function requestGetEmailPublicKeys(
  context: CallContext,
  corpNum: string,
  userId: string
): Promise<Spec.TaxInvoiceGetEmailPublicKeysApiResponse> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  return context.requestClient.requestJson<Spec.TaxInvoiceGetEmailPublicKeysApiResponse>({
    uri: '/Taxinvoice/EmailPublicKeys',
    corpNum,
    userId,
    method: 'GET',
  })
}
