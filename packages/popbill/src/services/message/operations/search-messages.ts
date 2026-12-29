import { mapMessageSearch } from '../mappers/response'
import { invalid } from '@/core/error'
import { validateSearchDate } from '@/core/validation'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function searchMessages(
  client: PopbillClient,
  request: DTO.MessageSearchRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageSearchResult> {
  return execute(client, options, 'message.searchMessages', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return mapMessageSearch(
      await requestSearch(
        context,
        request.businessNumber,
        request.startDate,
        request.endDate,
        [...request.stateCodes],
        request.messageTypes ? [...request.messageTypes] : undefined,
        request.isReserved,
        request.sentByCurrentUserOnly,
        request.sortOrder,
        request.pageNumber,
        request.pageSize,
        request.queryText,
        userId
      )
    )
  })
}

async function requestSearch(
  context: CallContext,
  corpNum: string,
  startDate: string,
  endDate: string,
  state: string[],
  item?: Spec.MessageType[],
  reserveYN?: boolean,
  senderYN?: boolean,
  order?: string,
  page?: number,
  perPage?: number,
  qString?: string,
  userId?: string
): Promise<Spec.MessageSearchApiResponse> {
  const dateError =
    validateSearchDate(startDate, '시작일자가 입력되지 않았습니다.', '시작일자 유형이 올바르지 않습니다.') ??
    validateSearchDate(endDate, '종료일자가 입력되지 않았습니다.', '종료일자 유형이 올바르지 않습니다.')
  if (dateError) throw dateError
  if (!Array.isArray(state) || !state.length) throw invalid('전송상태가 입력되지 않았습니다.')
  const query = new URLSearchParams({ SDate: startDate, EDate: endDate, State: state.join(',') })
  if (item?.length) query.set('Item', item.join(','))
  if (reserveYN != null) query.set('ReserveYN', reserveYN ? '1' : '0')
  if (senderYN != null) query.set('SenderOnly', senderYN ? '1' : '0')
  if (order) query.set('Order', order)
  if (page) query.set('Page', String(page))
  if (perPage) query.set('PerPage', String(perPage))
  if (qString) query.set('QString', qString)
  return request(context, corpNum, '/Message/Search?' + query.toString(), userId)
}
