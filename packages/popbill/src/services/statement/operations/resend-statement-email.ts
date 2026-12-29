import * as mappers from '../mappers/response'
import { documentPath, request, requiredText } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 안내메일을 재전송합니다. */
export function resendStatementEmail(
  client: PopbillClient,
  request: DTO.ResendStatementEmailInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.resendStatementEmail', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestSendEmail(context, request.businessNumber, request.documentTypeCode, request.managementKey, request.receiverEmailAddress, userId)
    )
  })
}

async function requestSendEmail(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  receiver: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  requiredText(receiver, '수신자 메일이 입력되지 않았습니다.')
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'EMAIL', { receiver })
}
