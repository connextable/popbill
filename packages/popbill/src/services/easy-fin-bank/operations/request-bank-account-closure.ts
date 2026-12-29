import * as mappers from '../mappers/response'
import type { EasyFinBankApiResponseBase } from '@connextable/popbill-spec'
import { accountPath, query, request, requiredText } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** Requests closure when the current paid subscription expires. */
export function requestBankAccountClosure(
  client: PopbillClient,
  request: DTO.EasyFinBankAccountReference,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankOperationResult> {
  return execute(client, options, 'easyFinBank.requestBankAccountClosure', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapOperation(
      await requestCloseBankAccount(context, request.businessNumber, request.bankCode, request.accountNumber, '일반', userId)
    )
  })
}

async function requestCloseBankAccount(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  closeType: '중도' | '일반' | (string & {}),
  userId?: string
): Promise<EasyFinBankApiResponseBase> {
  accountPath(bankCode, accountNumber)
  requiredText(closeType, '계좌 정액제 해지유형이 입력되지 않았습니다.')
  return request(
    context,
    corpNum,
    `/EasyFin/Bank/BankAccount/Close?${query({ BankCode: bankCode, AccountNumber: accountNumber, CloseType: closeType })}`,
    userId,
    'POST'
  )
}
