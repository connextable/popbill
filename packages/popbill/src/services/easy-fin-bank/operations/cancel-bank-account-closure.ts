import * as mappers from '../mappers/response'
import type { EasyFinBankApiResponseBase } from '@connextable/popbill-spec'
import { accountPath, query, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelBankAccountClosure(
  client: PopbillClient,
  request: DTO.EasyFinBankAccountReference,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankOperationResult> {
  return execute(client, options, 'easyFinBank.cancelBankAccountClosure', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapOperation(await requestRevokeCloseBankAccount(context, request.businessNumber, request.bankCode, request.accountNumber, userId))
  })
}

async function requestRevokeCloseBankAccount(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  userId?: string
): Promise<EasyFinBankApiResponseBase> {
  accountPath(bankCode, accountNumber)
  return request(
    context,
    corpNum,
    `/EasyFin/Bank/BankAccount/RevokeClose?${query({ BankCode: bankCode, AccountNumber: accountNumber })}`,
    userId,
    'POST'
  )
}
