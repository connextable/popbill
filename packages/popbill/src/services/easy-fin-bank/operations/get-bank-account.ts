import * as mappers from '../mappers/response'
import type { EasyFinBankAccountApiModel } from '@connextable/popbill-spec'
import { accountPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getBankAccount(
  client: PopbillClient,
  request: DTO.EasyFinBankAccountReference,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankAccount> {
  return execute(client, options, 'easyFinBank.getBankAccount', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapBankAccount(await requestGetBankAccountInfo(context, request.businessNumber, request.bankCode, request.accountNumber, userId))
  })
}

async function requestGetBankAccountInfo(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  userId?: string
): Promise<EasyFinBankAccountApiModel> {
  return request(context, corpNum, accountPath(bankCode, accountNumber), userId)
}
