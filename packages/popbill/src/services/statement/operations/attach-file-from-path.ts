import * as mappers from '../mappers/response'
import { readAttachment } from '@/core/read-file'
import { throwIfRequestAborted } from '@connextable/popbill-runtime/client'
import { invalid } from '@/core/error'
import { upload } from '../upload'
import { documentPath } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 경로의 파일을 첨부합니다. */
export function attachFileFromPath(
  client: PopbillClient,
  request: DTO.AttachStatementFileFromPathInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.attachFileFromPath', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestAttachFile(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        request.displayName,
        request.filePath,
        userId
      )
    )
  })
}

async function requestAttachFile(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  displayName: string,
  filePath: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  documentPath(itemCode, mgtKey)
  if (typeof filePath !== 'string') throw invalid('첨부파일 경로는 문자열만 입력 가능합니다.')
  let fileData: Buffer
  try {
    fileData = await readAttachment(filePath, context.signal)
  } catch {
    throwIfRequestAborted(context.signal)
    throw invalid(`파일을 읽을 수 없습니다. [${filePath}]`)
  }
  return upload(context, corpNum, itemCode, mgtKey, filePath, fileData, userId, displayName)
}
