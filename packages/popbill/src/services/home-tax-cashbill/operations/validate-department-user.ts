import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function validateDepartmentUser(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillOperationResult> {
  return execute(client, options, 'homeTaxCashbill.validateDepartmentUser', ['member', '141'], async (context) => {
    return requestCheckLoginDeptUser(context, request.businessNumber)
  })
}

function requestCheckLoginDeptUser(context: CallContext, corpNum: string): Promise<Spec.HomeTaxCashbillApiResponseBase> {
  return request(context, corpNum, '/HomeTax/Cashbill/DeptUser/Check', undefined, 'GET')
}
