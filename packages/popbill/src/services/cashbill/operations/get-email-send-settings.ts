import * as mappers from '../mappers/response'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getEmailSendSettings(
  client: PopbillClient,
  request: DTO.GetCashbillEmailSendSettingsInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillEmailSendSetting[]> {
  return execute(client, options, 'cashbill.getEmailSendSettings', ['member', '140'], async (context) => {
    const userId = context.userId

    return (await requestListEmailConfig(context, request.businessNumber, userId)).map(mappers.mapCashbillEmailSendSetting)
  })
}

async function requestListEmailConfig(context: CallContext, corpNum: string, userId?: string): Promise<Spec.CashbillEmailConfigApiModel[]> {
  return request(context, corpNum, '/Cashbill/EmailSendConfig', userId)
}
