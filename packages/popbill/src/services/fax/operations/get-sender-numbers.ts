import { mapFaxSenderNumber } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSenderNumbers(client: PopbillClient, request: DTO.FaxBusinessInput, options?: PopbillCallOptions): Promise<DTO.FaxSenderNumber[]> {
  return execute(client, options, 'fax.getSenderNumbers', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return (await requestGetSenderNumberList(context, request.businessNumber, userId)).map(mapFaxSenderNumber)
  })
}

async function requestGetSenderNumberList(context: CallContext, corpNum: string, userId?: string): Promise<Spec.FaxSenderNumberApiModel[]> {
  return request(context, corpNum, '/FAX/SenderNumber', userId)
}
