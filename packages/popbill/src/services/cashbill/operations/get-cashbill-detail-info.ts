import * as mappers from '../mappers/response'
import { request, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillDetailInfo(
  client: PopbillClient,
  request: DTO.GetCashbillDetailInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillDocumentOutput> {
  return execute(client, options, 'cashbill.getCashbillDetailInfo', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillDocumentOutput(await requestGetDetailInfo(context, request.businessNumber, request.managementKey, userId))
  })
}

async function requestGetDetailInfo(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<Spec.CashbillApiModel> {
  return request(context, corpNum, `${documentPath(mgtKey)}?Detail`, userId)
}
