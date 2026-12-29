import * as mappers from '../mappers/response'
import type { EasyFinBankFlatRateApiModel } from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { accountPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSubscriptionStatus(
  client: PopbillClient,
  request: DTO.EasyFinBankAccountReference,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankSubscription> {
  return execute(client, options, 'easyFinBank.getSubscriptionStatus', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapSubscription(await requestGetFlatRateState(context, request.businessNumber, request.bankCode, request.accountNumber, userId))
  })
}

async function requestGetFlatRateState(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  userId?: string
): Promise<EasyFinBankFlatRateApiModel> {
  accountPath(bankCode, accountNumber)
  if (bankCode.length !== 4) throw invalid('기관코드가 올바르지 않습니다.')
  return request(context, corpNum, `/EasyFin/Bank/Contract/${encodeURIComponent(bankCode)}/${encodeURIComponent(accountNumber)}`, userId)
}
