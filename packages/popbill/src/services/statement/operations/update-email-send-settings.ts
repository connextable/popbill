import * as mappers from '../mappers/response'
import { invalid } from '@/core/error'
import { request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 이메일 전송 설정을 수정합니다. */
export function updateEmailSendSettings(
  client: PopbillClient,
  request: DTO.UpdateStatementEmailSendSettingsInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.updateEmailSendSettings', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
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
): Promise<Spec.StatementApiResponseBase> {
  requiredText(emailType, '메일전송타입(EmailType)이 입력되지 않았습니다.')
  if (typeof sendYN !== 'boolean') throw invalid('메일전송여부(SendYN)가 입력되지 않았습니다.')
  const query = new URLSearchParams({ EmailType: emailType, SendYN: String(sendYN) })
  return request(context, corpNum, `/Statement/EmailSendConfig?${query.toString()}`, userId, 'POST')
}
