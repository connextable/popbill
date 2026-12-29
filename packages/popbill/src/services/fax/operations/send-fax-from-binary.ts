import { mapFaxSendInput } from '../mappers/document'
import { send } from '../send'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendFaxFromBinary(client: PopbillClient, request: DTO.SendFaxFromBinaryInput, options?: PopbillCallOptions): Promise<DTO.FaxReceipt> {
  return execute(client, options, 'fax.sendFaxFromBinary', ['member', '160', '161'], async (context) => {
    const files = request.files
    const form = mapFaxSendInput(request, files)

    return { receiptNumber: await send(context, request.businessNumber, form, files) }
  })
}
