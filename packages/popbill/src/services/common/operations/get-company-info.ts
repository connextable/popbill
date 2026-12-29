import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCompanyInfo(client: PopbillClient, request: DTO.CommonBusinessInput, options?: PopbillCallOptions): Promise<DTO.CommonCompany> {
  return execute(client, options, 'common.getCompanyInfo', ['member'], async (context) => {
    const userId = context.userId

    return map.company(await sendGetCorpInfo(context, request.businessNumber, userId))
  })
}

const sendGetCorpInfo = (context: CallContext, corpNum: string, userId?: string) =>
  request<Spec.CommonCorpInfoApiModel>(context, corpNum, '/CorpInfo', userId)
