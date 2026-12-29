import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSubscriptionRegistrationURL(
  client: PopbillClient,
  request: DTO.EasyFinBankBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankAccessURL> {
  return execute(client, options, 'easyFinBank.getSubscriptionRegistrationURL', ['member', '180'], async (context) => {
    const userId = context.userId

    return { url: await requestGetFlatRatePopUpURL(context, request.businessNumber, userId) }
  })
}

async function requestGetFlatRatePopUpURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return (await request<{ url: string }>(context, corpNum, '/EasyFin/Bank?TG=CHRG', userId)).url
}
