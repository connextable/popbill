import { mapAccountRegistration } from '../mappers/document'
import * as mappers from '../mappers/response'
import type { EasyFinBankApiResponseBase, EasyFinBankAccountFormApiModel } from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { query, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function registerBankAccount(
  client: PopbillClient,
  request: DTO.EasyFinBankRegisterAccountInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankOperationResult> {
  return execute(client, options, 'easyFinBank.registerBankAccount', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapOperation(
      await requestRegistBankAccount(
        context,
        request.businessNumber,
        { ...mapAccountRegistration(request.account), UsePeriod: request.subscriptionMonths },
        userId
      )
    )
  })
}

async function requestRegistBankAccount(
  context: CallContext,
  corpNum: string,
  account: EasyFinBankAccountFormApiModel & { UsePeriod?: number },
  userId?: string
): Promise<EasyFinBankApiResponseBase> {
  if (!account || typeof account !== 'object') throw invalid('계좌정보가 입력되지 않았습니다.')
  const { UsePeriod, ...body } = account
  // The provider expects the paid subscription period in the query, not the body.
  const suffix = query({ UsePeriod })
  return request(context, corpNum, `/EasyFin/Bank/BankAccount/Regist${suffix ? '?' + suffix : ''}`, userId, 'POST', body)
}
