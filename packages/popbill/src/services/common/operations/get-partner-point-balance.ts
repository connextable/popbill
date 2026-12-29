import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function getPartnerPointBalance(
  client: PopbillClient,
  request: DTO.CommonBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonPointBalance> {
  return execute(client, options, 'common.getPartnerPointBalance', 'point', async (context) => {
    return { remainingPoints: await context.point(request.businessNumber, (api, token, opts) => api.getPartnerBalance(token, opts)) }
  })
}
