import { mapCompany } from '../mappers/document'
import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function updateCompanyInfo(
  client: PopbillClient,
  request: DTO.UpdateCommonCompanyInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonOperationResult> {
  return execute(client, options, 'common.updateCompanyInfo', ['member'], async (context) => {
    const userId = context.userId

    return map.operation(await sendUpdateCorpInfo(context, request.businessNumber, userId, mapCompany(request.company)))
  })
}

const sendUpdateCorpInfo = (context: CallContext, corpNum: string, userId: string, info: Spec.CommonCorpInfoApiModel) => {
  required(info, '회사 정보가 입력되지 않았습니다.')
  return request<Spec.CommonOperationApiResponse>(context, corpNum, '/CorpInfo', userId, 'POST', info)
}
