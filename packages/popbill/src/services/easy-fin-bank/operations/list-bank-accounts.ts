import * as mappers from '../mappers/response'
import type { EasyFinBankAccountApiModel } from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listBankAccounts(
  client: PopbillClient,
  request: DTO.EasyFinBankBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankAccount[]> {
  return execute(client, options, 'easyFinBank.listBankAccounts', ['member', '180'], async (context) => {
    const userId = context.userId

    return (await requestListBankAccount(context, request.businessNumber, userId)).map(mappers.mapBankAccount)
  })
}

async function requestListBankAccount(context: CallContext, corpNum: string, userId?: string): Promise<EasyFinBankAccountApiModel[]> {
  return request(context, corpNum, '/EasyFin/Bank/ListBankAccount', userId)
}
