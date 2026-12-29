import { mapCompanyInfo } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { requestLookup, requireLookupText, validateLookupCorpNum } from '@/core/lookup'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 기업정보 조회. */
export function getCompanyInfo(client: PopbillClient, request: DTO.CompanyInfoInput, options?: PopbillCallOptions): Promise<DTO.CompanyInfo> {
  return execute(client, options, 'bizInfoCheck.getCompanyInfo', ['member', '171'], async (context) => {
    return mapCompanyInfo(await requestCheckBizInfo(context, request.businessNumber, request.targetBusinessNumber, context.userId))
  })
}

function requestCheckBizInfo(
  context: CallContext,
  corpNum: string,
  checkCorpNum: string,
  userId?: string
): Promise<Spec.BizInfoCheckCheckBizInfoApiResponse> {
  validateLookupCorpNum(corpNum)
  requireLookupText(checkCorpNum, '조회할 사업자번호가 입력되지 않았습니다.')
  return requestLookup(context, corpNum, `/BizInfo/Check?CN=${encodeURIComponent(checkCorpNum)}`, userId)
}
