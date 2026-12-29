import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 세금계산서 발행단가를 문자열로 조회합니다. */
export function getUnitCost(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceUnitCost> {
  return execute(client, options, 'taxInvoice.getUnitCost', ['member', '110'], async (context) => {
    const response = await requestGetUnitCost(context, request.businessNumber)
    return responseMappers.mapTaxInvoiceUnitCost(response)
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string): Promise<string> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  const response = await context.requestClient.requestJson<Spec.TaxInvoiceGetUnitCostApiResponse>({
    uri: '/Taxinvoice?cfg=UNITCOST',
    corpNum,
    method: 'GET',
  })
  return response.unitCost
}
