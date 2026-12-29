import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type { BusinessStatusesInput, BusinessStatus } from '../types'
import { invalid } from '@/core/error'
import type { ClosedownCheckCorpNumsApiResponse } from '@connextable/popbill-spec/closedown'
import { mapBusinessStatus } from '../mappers/response'

/** 사업자등록상태 대량 조회. */
export function checkBusinessStatuses(
  client: PopbillClient,
  request: BusinessStatusesInput,
  options?: PopbillCallOptions
): Promise<BusinessStatus[]> {
  return execute(client, options, 'closedown.checkBusinessStatuses', ['member', '170'], async (ctx) => {
    const targets = request.targetBusinessNumbers
    if (!Array.isArray(targets) || !targets.length) throw invalid('조회할 사업자번호배열이 입력되지 않았습니다.')
    const result = await ctx.requestClient.requestJson<ClosedownCheckCorpNumsApiResponse>({
      corpNum: request.businessNumber,
      userId: ctx.userId,
      uri: '/CloseDown',
      method: 'POST',
      body: JSON.stringify(targets),
    })
    return result.map(mapBusinessStatus)
  })
}
