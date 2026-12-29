import { url, numberPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getFaxPreviewURL(client: PopbillClient, request: DTO.FaxReceiptInput, options?: PopbillCallOptions): Promise<DTO.FaxAccessURL> {
  return execute(client, options, 'fax.getFaxPreviewURL', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return { url: await requestGetPreviewURL(context, request.businessNumber, request.receiptNumber, userId) }
  })
}

async function requestGetPreviewURL(context: CallContext, corpNum: string, receiptNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, numberPath('/FAX/Preview/', receiptNum, '접수번호가 입력되지 않았습니다.'), userId)
}
