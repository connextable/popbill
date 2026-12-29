import { mapAccountHolderInfo } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { requestLookup, validateLookupCorpNum } from '@/core/lookup'
import { accountQuery } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 예금주 성명 조회. */
export function checkAccountHolderName(
  client: PopbillClient,
  request: DTO.AccountHolderNameInput,
  options?: PopbillCallOptions
): Promise<DTO.AccountHolderInfo> {
  return execute(client, options, 'accountCheck.checkAccountHolderName', ['member', '182', '183'], async (context) => {
    return mapAccountHolderInfo(
      await requestCheckAccountInfo(context, request.businessNumber, request.bankCode, request.accountNumber, context.userId)
    )
  })
}

function requestCheckAccountInfo(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  userId?: string
): Promise<Spec.AccountCheckCheckAccountInfoApiResponse> {
  validateLookupCorpNum(corpNum)
  return requestLookup(context, corpNum, `/EasyFin/AccountCheck?${accountQuery(bankCode, accountNumber)}`, userId, 'POST')
}
