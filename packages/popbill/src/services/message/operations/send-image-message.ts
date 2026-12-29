import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { escapeMultipartFileName, stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { validateCorpNum } from '@/core/validation'
import type * as Spec from '@connextable/popbill-spec'
import { required } from '../common'
import { mapMessage } from '../mappers/document'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendImageMessage(
  client: PopbillClient,
  request: DTO.SendImageMessageRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageReceiptResult> {
  return execute(client, options, 'message.sendImageMessage', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId
    const { businessNumber: corpNum, image } = request
    const body = mapMessage(request)
    const error = validateCorpNum(corpNum)
    if (error) throw error
    if (!image || typeof image !== 'object') throw invalid('첨부파일이 입력되지 않았습니다.')
    let binary: { fileName: string; fileData: Buffer }
    const { filePath } = image
    if (filePath !== undefined) {
      if (image.fileName !== undefined || image.fileData !== undefined) throw invalid('경로와 바이너리를 동시에 입력할 수 없습니다.')
      required(filePath, '첨부파일 경로가 입력되지 않았습니다.')
      const { readAttachment } = await import('@/core/read-file')
      binary = { fileName: filePath, fileData: await readAttachment(filePath, context.signal) }
    } else binary = image
    if (!binary || !Buffer.isBuffer(binary.fileData)) throw invalid('첨부파일 바이너리가 입력되지 않았습니다.')
    required(binary.fileName, '첨부파일명이 입력되지 않았습니다.')
    // MMS uses file; document attachment APIs use Filedata.
    const boundary = '----POPBILL-MESSAGE-' + randomUUID()
    const fileName = escapeMultipartFileName(path.basename(binary.fileName))
    const payload = Buffer.concat([
      Buffer.from('--' + boundary + '\r\nContent-Disposition: form-data; name="form"\r\n\r\n' + stringifyWithoutEmptyValues(body) + '\r\n'),
      Buffer.from(
        '--' +
          boundary +
          '\r\nContent-Disposition: form-data; name="file"; filename="' +
          fileName +
          '"\r\nContent-Type: application/octet-stream\r\n\r\n'
      ),
      binary.fileData,
      Buffer.from('\r\n--' + boundary + '--\r\n'),
    ])
    const response = await context.requestClient.requestJson<Spec.MessageReceiptApiResponse>({
      corpNum,
      uri: '/MMS',
      userId,
      method: 'POST',
      body: payload,
      contentType: 'multipart/form-data; boundary=' + boundary,
    })
    return { receiptNumber: response.receiptNum }
  })
}
