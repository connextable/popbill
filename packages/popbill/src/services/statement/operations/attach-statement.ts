import * as mappers from '../mappers/response'
import { documentPath, request, requiredText, validateItemCode } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 다른 전자명세서를 첨부합니다. */
export function attachStatement(
  client: PopbillClient,
  request: DTO.AttachStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.attachStatement', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestAttachStatement(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        request.attachedDocumentTypeCode,
        request.attachedManagementKey,
        userId
      )
    )
  })
}

async function requestAttachStatement(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  subItemCode: StatementItemCode,
  subMgtKey: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  validateItemCode(subItemCode)
  requiredText(subMgtKey, '첨부할 명세서 문서번호가 입력되지 않았습니다.')
  return request(context, corpNum, `${documentPath(itemCode, mgtKey)}/AttachStmt`, userId, 'POST', {
    ItemCode: Number(subItemCode),
    MgtKey: subMgtKey,
  })
}
