import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 부서사용자 로그인 검증. */
export function validateDepartmentUserLogin(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceOperationResult> {
  return execute(client, options, 'homeTaxTaxInvoice.validateDepartmentUserLogin', ['member', '111'], async (context) => {
    return mappers.mapOperation(await requestCheckLoginDeptUser(context, request.businessNumber))
  })
}

function requestCheckLoginDeptUser(context: CallContext, corpNum: string): Promise<Spec.HomeTaxTaxInvoiceApiResponseBase> {
  return request(context, corpNum, `${BASE_PATH}/DeptUser/Check`, undefined)
}
