import { mapAccountCheckChargeInfo } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { requestLookup } from '@/core/lookup'
import { costQuery } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 과금정보 조회. */
export function getChargeInfo(
  client: PopbillClient,
  request: DTO.AccountCheckChargeInput,
  options?: PopbillCallOptions
): Promise<DTO.AccountCheckChargeInfo> {
  return execute(client, options, 'accountCheck.getChargeInfo', ['member', '182', '183'], async (context) => {
    return mapAccountCheckChargeInfo(await requestGetChargeInfo(context, request.businessNumber, request.serviceType, context.userId))
  })
}

function requestGetChargeInfo(
  context: CallContext,
  corpNum: string,
  serviceType?: string,
  userId?: string
): Promise<Spec.AccountCheckChargeInfoApiResponse> {
  return requestLookup(context, corpNum, `/EasyFin/AccountCheck/ChargeInfo${costQuery(serviceType)}`, userId)
}
