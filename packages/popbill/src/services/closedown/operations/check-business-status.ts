import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type { BusinessStatusInput, BusinessStatus } from '../types'
import { invalid } from '@/core/error'
import type { ClosedownCheckCorpNumApiResponse } from '@connextable/popbill-spec/closedown'
import { mapBusinessStatus } from '../mappers/response'

/** 사업자등록상태 단건 조회. */
export function checkBusinessStatus(client: PopbillClient, request: BusinessStatusInput, options?: PopbillCallOptions): Promise<BusinessStatus> {
  return execute(client, options, 'closedown.checkBusinessStatus', ['member', '170'], async (ctx) => {
    const { targetBusinessNumber: target } = request
    if (typeof target !== 'string' || !target.trim()) throw invalid('조회할 사업자번호가 입력되지 않았습니다.')
    const result = await ctx.requestClient.requestJson<ClosedownCheckCorpNumApiResponse>({
      corpNum: request.businessNumber,
      userId: ctx.userId,
      uri: '/CloseDown?CN=' + encodeURIComponent(target),
    })
    return mapBusinessStatus(result)
  })
}
