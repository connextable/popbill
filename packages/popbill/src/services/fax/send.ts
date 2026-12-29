import type { CallContext } from '@/core/execute'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { escapeMultipartFileName, stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { requiredText } from './common'
import type { SendFaxFromBinaryInput } from './types'

type Files = SendFaxFromBinaryInput['files']
export async function send(context: CallContext, corpNum: string, form: Spec.FaxSendApiModel, files: Files) {
  for (const file of files) {
    requiredText(file?.fileName, '전송할 파일명이 입력되지 않았습니다.')
    if (!Buffer.isBuffer(file.fileData)) throw invalid('전송할 파일 바이너리가 입력되지 않았습니다.')
  }
  const payload = multipart(form, files)
  const result = await context.requestClient.requestJson<Spec.FaxReceiptApiResponse>({
    corpNum,
    uri: '/FAX',
    userId: context.userId,
    method: 'POST',
    body: payload.body,
    contentType: payload.contentType,
  })
  return result.receiptNum
}
function multipart(form: Spec.FaxSendApiModel, files: Files): { body: Buffer; contentType: string } {
  const boundary = `----POPBILL-FAX-${randomUUID()}`
  const chunks: Buffer[] = [
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="form"\r\n\r\n${stringifyWithoutEmptyValues(form)}\r\n`),
  ]
  for (const file of files) {
    const fileName = escapeMultipartFileName(path.basename(file.fileName))
    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: application/octet-stream\r\n\r\n`
      ),
      file.fileData,
      Buffer.from('\r\n')
    )
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`))
  return { body: Buffer.concat(chunks), contentType: `multipart/form-data; boundary=${boundary}` }
}
