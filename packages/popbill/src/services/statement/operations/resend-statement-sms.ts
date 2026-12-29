import * as mappers from '../mappers/response'
import { documentPath, request, requiredText } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문자를 재전송합니다. */
export function resendStatementSMS(
  client: PopbillClient,
  request: DTO.ResendStatementSMSInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.resendStatementSMS', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestSendSms(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        request.senderPhoneNumber,
        request.receiverPhoneNumber,
        request.messageBody,
        userId
      )
    )
  })
}

async function requestSendSms(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  sender: string,
  receiver: string,
  contents: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  requiredText(sender, '발신번호가 입력되지 않았습니다.')
  requiredText(receiver, '수신번호가 입력되지 않았습니다.')
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'SMS', { sender, receiver, contents })
}
