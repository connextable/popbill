import { mapFaxResult } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, numberPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getFaxResultsByRequest(client: PopbillClient, request: DTO.FaxRequestInput, options?: PopbillCallOptions): Promise<DTO.FaxResult[]> {
  return execute(client, options, 'fax.getFaxResultsByRequest', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return (await requestGetFaxResultRN(context, request.businessNumber, request.requestNumber, userId)).map(mapFaxResult)
  })
}

async function requestGetFaxResultRN(context: CallContext, corpNum: string, requestNum: string, userId?: string): Promise<Spec.FaxResultApiModel[]> {
  return request(context, corpNum, numberPath('/FAX/Get/', requestNum, '전송요청번호가 입력되지 않았습니다.'), userId)
}
