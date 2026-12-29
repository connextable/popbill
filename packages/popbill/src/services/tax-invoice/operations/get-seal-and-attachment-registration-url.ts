import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인감 및 첨부문서 등록 URL을 조회합니다. */
export function getSealAndAttachmentRegistrationURL(
  client: PopbillClient,
  request: DTO.GetSealAndAttachmentRegistrationURLInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAccessUrl> {
  return execute(client, options, 'taxInvoice.getSealAndAttachmentRegistrationURL', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetSealUrl(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceAccessUrl(taxInvoiceApiResponse)
  })
}

async function requestGetSealUrl(context: CallContext, corpNum: string, userId: string): Promise<Spec.TaxInvoiceGetSealUrlApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceGetSealUrlApiResponse>({
    uri: '/Member?TG=SEAL',
    corpNum,
    userId,
    method: 'GET',
  })
}
