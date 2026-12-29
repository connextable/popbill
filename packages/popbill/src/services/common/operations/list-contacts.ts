import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listContacts(client: PopbillClient, request: DTO.CommonBusinessInput, options?: PopbillCallOptions): Promise<DTO.CommonContact[]> {
  return execute(client, options, 'common.listContacts', ['member'], async (context) => {
    const userId = context.userId

    return (await sendListContact(context, request.businessNumber, userId)).map(map.contact)
  })
}

const sendListContact = (context: CallContext, corpNum: string, userId?: string) =>
  request<Spec.CommonContactApiModel[]>(context, corpNum, '/IDs', userId)
