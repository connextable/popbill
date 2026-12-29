import * as responseMappers from '../mappers/response'
import { validateGetUrlInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 세금계산서 문서함 팝업 URL을 조회합니다. */
export function getTaxInvoiceBoxURL(
  client: PopbillClient,
  request: DTO.GetTaxInvoiceBoxURLInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAccessUrl> {
  return execute(client, options, 'taxInvoice.getTaxInvoiceBoxURL', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetUrl(context, request.businessNumber, request.taxInvoiceBoxScope, context.userId)

    return responseMappers.mapTaxInvoiceAccessUrlFromString(taxInvoiceApiResponse)
  })
}

async function requestGetUrl(context: CallContext, corpNum: string, togo: Spec.TaxInvoiceGetUrlTogo, userId: string): Promise<string> {
  validateGetUrlInputs(corpNum, togo)

  const response = await context.requestClient.requestJson<Spec.TaxInvoiceGetUrlApiResponse>({
    uri: `/Taxinvoice?TG=${togo}`,
    corpNum,
    userId,
    method: 'GET',
  })

  return response.url
}
