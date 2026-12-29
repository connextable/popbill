import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getBankAccountManagementURL(
  client: PopbillClient,
  request: DTO.EasyFinBankBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankAccessURL> {
  return execute(client, options, 'easyFinBank.getBankAccountManagementURL', ['member', '180'], async (context) => {
    const userId = context.userId

    return { url: await requestGetBankAccountMgtURL(context, request.businessNumber, userId) }
  })
}

async function requestGetBankAccountMgtURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return (await request<{ url: string }>(context, corpNum, '/EasyFin/Bank?TG=BankAccount', userId)).url
}
