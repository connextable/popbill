import * as mappers from '../mappers/response'
import { documentPath, request, requiredText } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 첨부파일을 삭제합니다. */
export function deleteAttachedFile(
  client: PopbillClient,
  request: DTO.DeleteStatementAttachedFileInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.deleteAttachedFile', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestDeleteFile(context, request.businessNumber, request.documentTypeCode, request.managementKey, request.fileIdentifier, userId)
    )
  })
}

async function requestDeleteFile(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  fileId: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  requiredText(fileId, '파일아이디가 입력되지 않았습니다.')
  return request(context, corpNum, `${documentPath(itemCode, mgtKey)}/Files/${encodeURIComponent(fileId)}`, userId, 'DELETE')
}
