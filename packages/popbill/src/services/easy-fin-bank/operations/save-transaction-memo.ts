import * as mappers from '../mappers/response'
import type { EasyFinBankApiResponseBase } from '@connextable/popbill-spec'
import { query, request, requiredText } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function saveTransactionMemo(
  client: PopbillClient,
  request: DTO.EasyFinBankSaveMemoInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankOperationResult> {
  return execute(client, options, 'easyFinBank.saveTransactionMemo', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapOperation(await requestSaveMemo(context, request.businessNumber, request.transactionId, request.memo, userId))
  })
}

async function requestSaveMemo(
  context: CallContext,
  corpNum: string,
  transactionId: string,
  memo: string,
  userId?: string
): Promise<EasyFinBankApiResponseBase> {
  requiredText(transactionId, '거래내역 아이디가 입력되지 않았습니다.')
  requiredText(memo, '메모가 입력되지 않았습니다.')
  return request(context, corpNum, `/EasyFin/Bank/SaveMemo?${query({ TID: transactionId, Memo: memo })}`, userId, 'POST')
}
