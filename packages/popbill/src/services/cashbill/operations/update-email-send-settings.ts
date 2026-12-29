import * as mappers from '../mappers/response'
import { invalid } from '@/core/error'
import { request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function updateEmailSendSettings(
  client: PopbillClient,
  request: DTO.UpdateCashbillEmailSendSettingsInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.updateEmailSendSettings', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(
      await requestUpdateEmailConfig(context, request.businessNumber, request.emailTypeCode, request.sendEnabled, userId)
    )
  })
}

async function requestUpdateEmailConfig(
  context: CallContext,
  corpNum: string,
  emailType: string,
  sendYN: boolean,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  requiredText(emailType, '메일 전송 유형이 입력되지 않았습니다.')
  if (typeof sendYN !== 'boolean') throw invalid('메일 전송 여부가 올바르지 않습니다.')
  const query = new URLSearchParams({ EmailType: emailType, SendYN: String(sendYN) })
  return request(context, corpNum, `/Cashbill/EmailSendConfig?${query.toString()}`, userId, 'POST')
}
