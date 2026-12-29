import { mapAccountHolderIdentityInfo } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { requestLookup, requireLookupText, validateLookupCorpNum } from '@/core/lookup'
import { accountQuery } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 실명번호를 이용한 예금주 조회. */
export function verifyAccountHolderIdentity(
  client: PopbillClient,
  request: DTO.AccountHolderIdentityInput,
  options?: PopbillCallOptions
): Promise<DTO.AccountHolderIdentityInfo> {
  return execute(client, options, 'accountCheck.verifyAccountHolderIdentity', ['member', '182', '183'], async (context) => {
    return mapAccountHolderIdentityInfo(
      await requestCheckDepositorInfo(
        context,
        request.businessNumber,
        request.bankCode,
        request.accountNumber,
        request.identityNumberType,
        request.identityNumber,
        context.userId
      )
    )
  })
}

function requestCheckDepositorInfo(
  context: CallContext,
  corpNum: string,
  bankCode: string,
  accountNumber: string,
  identityNumType: string,
  identityNum: string,
  userId?: string
): Promise<Spec.AccountCheckCheckDepositorInfoApiResponse> {
  validateLookupCorpNum(corpNum)
  const query = accountQuery(bankCode, accountNumber)
  requireLookupText(identityNumType, '등록번호 유형이 입력되지 않았습니다.')
  if (!/^[PB]$/.test(identityNumType)) throw invalid('올바른 등록번호 유형이 아닙니다.')
  requireLookupText(identityNum, '등록번호가 입력되지 않았습니다.')
  if (!/^\d+$/.test(identityNum)) throw invalid('등록번호는 숫자만 입력 가능합니다.')
  return requestLookup(
    context,
    corpNum,
    `/EasyFin/DepositorCheck?${query}&t=${encodeURIComponent(identityNumType)}&p=${encodeURIComponent(identityNum)}`,
    userId,
    'POST'
  )
}
