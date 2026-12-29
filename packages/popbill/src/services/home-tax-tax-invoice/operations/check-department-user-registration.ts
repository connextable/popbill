import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 부서사용자 등록 여부. */
export function checkDepartmentUserRegistration(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceOperationResult> {
  return execute(client, options, 'homeTaxTaxInvoice.checkDepartmentUserRegistration', ['member', '111'], async (context) => {
    const userId = context.userId

    return mappers.mapOperation(await requestCheckDeptUser(context, request.businessNumber, userId))
  })
}

function requestCheckDeptUser(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxTaxInvoiceApiResponseBase> {
  return request(context, corpNum, `${BASE_PATH}/DeptUser`, userId)
}
