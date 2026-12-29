import { mapFaxSendInput } from '../mappers/document'
import { requiredText } from '../common'
import { send } from '../send'
import { readAttachment } from '@/core/read-file'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendFaxFromPaths(client: PopbillClient, request: DTO.SendFaxFromPathsInput, options?: PopbillCallOptions): Promise<DTO.FaxReceipt> {
  return execute(client, options, 'fax.sendFaxFromPaths', ['member', '160', '161'], async (context) => {
    const { businessNumber, filePaths: files } = request
    const form = mapFaxSendInput(request, files)
    for (const path of files) requiredText(path, '전송할 파일경로가 입력되지 않았습니다.')
    const binary = await Promise.all(files.map(async (fileName) => ({ fileName, fileData: await readAttachment(fileName, context.signal) })))
    return { receiptNumber: await send(context, businessNumber, form, binary) }
  })
}
