import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function getPartnerPointChargeURL(
  client: PopbillClient,
  request: DTO.CommonBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonAccessURL> {
  return execute(client, options, 'common.getPartnerPointChargeURL', 'point', async (context) => {
    return { accessUrl: await context.point(request.businessNumber, (api, token, opts) => api.getPartnerURL(token, 'CHRG', opts)) }
  })
}
