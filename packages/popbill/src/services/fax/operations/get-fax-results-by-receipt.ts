import { mapFaxResult } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, numberPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getFaxResultsByReceipt(client: PopbillClient, request: DTO.FaxReceiptInput, options?: PopbillCallOptions): Promise<DTO.FaxResult[]> {
  return execute(client, options, 'fax.getFaxResultsByReceipt', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return (await requestGetFaxResult(context, request.businessNumber, request.receiptNumber, userId)).map(mapFaxResult)
  })
}

async function requestGetFaxResult(context: CallContext, corpNum: string, receiptNum: string, userId?: string): Promise<Spec.FaxResultApiModel[]> {
  return request(context, corpNum, numberPath('/FAX/', receiptNum, '접수번호가 입력되지 않았습니다.'), userId)
}
