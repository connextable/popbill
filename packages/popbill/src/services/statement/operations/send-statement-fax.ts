import { mapStatementDocument } from '../mappers/document'
import { request, requiredText, validateStatement } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서를 선팩스로 전송합니다. */
export function sendStatementFAX(
  client: PopbillClient,
  request: DTO.SendStatementFAXInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementFAXReceipt> {
  return execute(client, options, 'statement.sendStatementFAX', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return {
      receiptNumber: await requestFaxSend(
        context,
        request.businessNumber,
        mapStatementDocument(request.document),
        request.senderPhoneNumber,
        request.receiverPhoneNumber,
        userId
      ),
    }
  })
}

async function requestFaxSend(
  context: CallContext,
  corpNum: string,
  statement: Spec.StatementApiModel,
  sendNum: string,
  receiveNum: string,
  userId?: string
): Promise<string> {
  validateStatement(statement)
  requiredText(sendNum, '발신번호가 입력되지 않았습니다.')
  requiredText(receiveNum, '수신번호가 입력되지 않았습니다.')
  const response = await request<{ receiptNum: string }>(context, corpNum, '/Statement', userId, 'FAX', { ...statement, sendNum, receiveNum })
  return response.receiptNum
}
