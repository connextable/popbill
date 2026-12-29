import type { CallContext } from '@/core/execute'
import { validateCorpNum } from '@/core/validation'
import { invalid } from '@/core/error'
import { buildSingleFileMultipartPayload } from '@/core/multipart'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import type * as Spec from '@connextable/popbill-spec/statement'
import type { StatementItemCode } from './wire-types'
import { documentPath, requiredText } from './common'
export async function upload(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  fileName: string,
  fileData: Buffer,
  userId?: string,
  displayName?: string
): Promise<Spec.StatementApiResponseBase> {
  const uri = `${documentPath(itemCode, mgtKey)}/Files`
  const error = validateCorpNum(corpNum)
  if (error) throw error
  requiredText(fileName, '첨부파일명이 입력되지 않았습니다.')
  if (!Buffer.isBuffer(fileData)) throw invalid('첨부파일 바이너리가 입력되지 않았습니다.')
  const payload = buildSingleFileMultipartPayload({
    filePathOrName: fileName,
    fileData,
    displayName,
    formData: displayName === undefined ? '' : stringifyWithoutEmptyValues({ DisplayName: displayName }),
  })
  return context.requestClient.requestJson<Spec.StatementApiResponseBase>({
    uri,
    corpNum,
    userId,
    method: 'POST',
    body: new Uint8Array(payload.body),
    contentType: payload.contentType,
  })
}
