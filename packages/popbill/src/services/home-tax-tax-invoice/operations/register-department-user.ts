import * as mappers from '../mappers'
import { invalid } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 부서사용자 등록. */
export function registerDepartmentUser(
  client: PopbillClient,
  request: DTO.RegisterHomeTaxTaxInvoiceDepartmentUserInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceOperationResult> {
  return execute(client, options, 'homeTaxTaxInvoice.registerDepartmentUser', ['member', '111'], async (context) => {
    const userId = context.userId

    if (request.identityNumber != null && request.identityNumber !== '' && !/^\d{7}$/.test(request.identityNumber))
      invalid('identityNumber는 주민번호 앞 7자리여야 합니다.', 'registerDepartmentUser')
    return mappers.mapOperation(
      await requestRegistDeptUser(
        context,
        request.businessNumber,
        request.departmentUserId,
        request.departmentPassword,
        request.identityNumber,
        userId
      )
    )
  })
}

function requestRegistDeptUser(
  context: CallContext,
  corpNum: string,
  departmentUserId: string,
  departmentPassword: string,
  ...options: [userId?: string] | [identityNumber: string | null | undefined, userId: string | undefined]
): Promise<Spec.HomeTaxTaxInvoiceApiResponseBase> {
  required(departmentUserId, '홈택스 전자세금계산서 부서사용자 아이디가 입력되지 않았습니다.')
  required(departmentPassword, '홈택스 전자세금계산서 부서사용자 비밀번호가 입력되지 않았습니다.')
  const identityNumber = options.length > 1 ? options[0] : undefined
  const userId = options.length > 1 ? options[1] : options[0]
  return request(context, corpNum, `${BASE_PATH}/DeptUser`, userId ?? undefined, 'POST', {
    id: departmentUserId,
    pwd: departmentPassword,
    secAuth: identityNumber,
  })
}
