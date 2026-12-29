import * as mappers from '../mappers/response'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 이메일 전송 설정을 조회합니다. */
export function getEmailSendSettings(
  client: PopbillClient,
  request: DTO.GetStatementEmailSendSettingsInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementEmailSendSetting[]> {
  return execute(client, options, 'statement.getEmailSendSettings', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return (await requestListEmailConfig(context, request.businessNumber, userId)).map(mappers.mapStatementEmailSendSetting)
  })
}

async function requestListEmailConfig(context: CallContext, corpNum: string, userId?: string): Promise<Spec.StatementEmailConfigApiModel[]> {
  return request(context, corpNum, '/Statement/EmailSendConfig', userId)
}
