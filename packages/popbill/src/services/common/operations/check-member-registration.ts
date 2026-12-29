import { parseSafeInteger } from '@connextable/popbill-utils'
import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, query, validateBusiness } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkMemberRegistration(
  client: PopbillClient,
  request: DTO.CommonBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonMembershipStatus> {
  return execute(client, options, 'common.checkMemberRegistration', 'anonymous', async (context) => {
    const { businessNumber } = request
    validateBusiness(businessNumber)
    const result = await sendCheckIsMember(context, businessNumber)
    return { ...map.operation(result), isMember: parseSafeInteger(result.code) === 1 }
  })
}

const sendCheckIsMember = (context: CallContext, corpNum: string) =>
  request<Spec.CommonOperationApiResponse>(context, undefined, '/Join?' + query({ CorpNum: corpNum, LID: context.linkId }))
