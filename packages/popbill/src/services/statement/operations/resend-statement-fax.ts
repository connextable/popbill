import * as mappers from '../mappers/response'
import { documentPath, request, requiredText } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 팩스를 재전송합니다. */
export function resendStatementFAX(
  client: PopbillClient,
  request: DTO.ResendStatementFAXInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.resendStatementFAX', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestSendFax(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        request.senderPhoneNumber,
        request.receiverPhoneNumber,
        userId
      )
    )
  })
}

async function requestSendFax(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  sender: string,
  receiver: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  requiredText(sender, '발신번호가 입력되지 않았습니다.')
  requiredText(receiver, '수신번호가 입력되지 않았습니다.')
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'FAX', { sender, receiver })
}
