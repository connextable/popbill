import { mapAccountChanges } from '../mappers/document'
import * as mappers from '../mappers/response'
import type { EasyFinBankApiResponseBase, EasyFinBankUpdateAccountFormApiModel } from '@connextable/popbill-spec'
import { accountPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function updateBankAccount(
  client: PopbillClient,
  request: DTO.EasyFinBankUpdateAccountInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankOperationResult> {
  return execute(client, options, 'easyFinBank.updateBankAccount', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapOperation(
      await requestUpdateBankAccount(
        context,
        request.businessNumber,
        request.bankCode,
        request.accountNumber,
        mapAccountChanges(request.account),
        userId
      )
    )
  })
}

async function requestUpdateBankAccount(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  account: EasyFinBankUpdateAccountFormApiModel,
  userId: string
): Promise<EasyFinBankApiResponseBase> {
  return request(context, corpNum, accountPath(bankCode, accountNumber) + '/Update', userId, 'POST', {
    ...account,
    BankCode: bankCode,
    AccountNumber: accountNumber,
  })
}
