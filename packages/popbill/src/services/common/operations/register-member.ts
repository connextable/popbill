import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, validateBusiness } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function registerMember(
  client: PopbillClient,
  request: DTO.RegisterMemberInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonOperationResult> {
  return execute(client, options, 'common.registerMember', 'anonymous', async (context) => {
    const { businessNumber } = request
    validateBusiness(businessNumber)
    return map.operation(
      await sendJoinMember(context, {
        LinkID: context.linkId,
        CorpNum: businessNumber,
        ID: request.userId,
        Password: request.password,
        CorpName: request.company.companyName,
        CEOName: request.company.chiefExecutiveOfficerName,
        Addr: request.company.address,
        BizType: request.company.businessType,
        BizClass: request.company.businessClass,
        ContactName: request.contactName,
        ContactTEL: request.contactPhoneNumber,
        ContactEmail: request.contactEmailAddress,
      })
    )
  })
}

const sendJoinMember = (context: CallContext, form: Spec.CommonJoinFormApiModel) => {
  return request<Spec.CommonOperationApiResponse>(context, undefined, '/Join', undefined, 'POST', form)
}
