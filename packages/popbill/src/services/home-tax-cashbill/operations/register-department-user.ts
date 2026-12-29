import { failInput } from '../validation'
import { request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function registerDepartmentUser(
  client: PopbillClient,
  request: DTO.RegisterHomeTaxCashbillDepartmentUserInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillOperationResult> {
  return execute(client, options, 'homeTaxCashbill.registerDepartmentUser', ['member', '141'], async (context) => {
    const userId = context.userId

    if (
      request.representativeIdentityPrefix != null &&
      request.representativeIdentityPrefix !== '' &&
      !/^\d{7}$/.test(request.representativeIdentityPrefix)
    )
      failInput('registerDepartmentUser', 'representativeIdentityPrefix는 숫자 7자리여야 합니다.')
    return requestRegistDeptUser(
      context,
      request.businessNumber,
      request.departmentUserId,
      request.departmentUserPassword,
      request.representativeIdentityPrefix,
      userId
    )
  })
}

function requestRegistDeptUser(
  context: CallContext,
  corpNum: string,
  departmentUserId: string,
  departmentUserPassword: string,
  ...options: (string | null | undefined)[]
): Promise<Spec.HomeTaxCashbillApiResponseBase> {
  requiredText(departmentUserId, '홈택스 현금영수증 부서사용자 아이디가 입력되지 않았습니다.')
  requiredText(departmentUserPassword, '홈택스 현금영수증 부서사용자 비밀번호가 입력되지 않았습니다.')
  // 레거시의 짧은 오버로드는 IdentityNum 없이 바로 UserID를 받습니다.
  const identityNumber = options.length >= 2 ? options[0] : undefined
  const userId = options.length >= 2 ? options[1] : options[0]
  return request(context, corpNum, '/HomeTax/Cashbill/DeptUser', userId ?? undefined, 'POST', {
    id: departmentUserId,
    pwd: departmentUserPassword,
    secAuth: identityNumber,
  })
}
