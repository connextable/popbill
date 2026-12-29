import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkDepartmentUserRegistration(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillOperationResult> {
  return execute(client, options, 'homeTaxCashbill.checkDepartmentUserRegistration', ['member', '141'], async (context) => {
    const userId = context.userId

    return requestCheckDeptUser(context, request.businessNumber, userId)
  })
}

function requestCheckDeptUser(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxCashbillApiResponseBase> {
  return request(context, corpNum, '/HomeTax/Cashbill/DeptUser', userId, 'GET')
}
