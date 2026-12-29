import * as mappers from '../mappers/response'
import { invalid } from '@/core/error'
import { upload } from '../upload'
import type { StatementBinaryFile, StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 바이너리 파일을 첨부합니다. */
export function attachFileFromBinary(
  client: PopbillClient,
  request: DTO.AttachStatementFileFromBinaryInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.attachFileFromBinary', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestAttachFileBinary(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        { fileName: request.fileName, fileData: request.fileData },
        userId
      )
    )
  })
}

async function requestAttachFileBinary(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  binaryFile: StatementBinaryFile,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  if (!binaryFile || typeof binaryFile !== 'object') throw invalid('첨부파일 정보가 입력되지 않았습니다.')
  return upload(context, corpNum, itemCode, mgtKey, binaryFile.fileName, binaryFile.fileData, userId)
}
