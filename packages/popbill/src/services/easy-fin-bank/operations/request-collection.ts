import { isValidDate8 } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { accountPath, query, request, requiredText } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function requestCollection(
  client: PopbillClient,
  request: DTO.EasyFinBankRequestCollectionInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankCollectionReceipt> {
  return execute(client, options, 'easyFinBank.requestCollection', ['member', '180'], async (context) => {
    const userId = context.userId

    return {
      collectionId: await requestRequestJob(
        context,
        request.businessNumber,
        request.bankCode,
        request.accountNumber,
        request.startDate,
        request.endDate,
        userId
      ),
    }
  })
}

/** JobID expires one hour after the collection request. */
async function requestRequestJob(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  startDate: string,
  endDate: string,
  userId?: string
): Promise<string> {
  accountPath(bankCode, accountNumber)
  requiredText(startDate, '시작일자가 입력되지 않았습니다.')
  requiredText(endDate, '종료일자가 입력되지 않았습니다.')
  if (!isValidDate8(startDate)) throw invalid('시작일자가 유형이 올바르지 않습니다.')
  if (!isValidDate8(endDate)) throw invalid('종료일자가 유형이 올바르지 않습니다.')
  return (
    await request<{ jobID: string }>(
      context,
      corpNum,
      `/EasyFin/Bank/BankAccount?${query({ BankCode: bankCode, AccountNumber: accountNumber, SDate: startDate, EDate: endDate })}`,
      userId,
      'POST'
    )
  ).jobID
}
