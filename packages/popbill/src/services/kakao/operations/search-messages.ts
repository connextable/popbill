import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import { invalid } from '@/core/error'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function searchMessages(
  client: PopbillClient,
  request: DTO.SearchKakaoMessagesRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoSearchResult> {
  return execute(client, options, 'kakao.searchMessages', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const page = request.pageNumber ?? 1,
      size = request.pageSize ?? 100
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(size) || size < 1) throw invalid('페이지 범위가 올바르지 않습니다.')
    const value = await requestSearch(
      context,
      request.businessNumber,
      request.startDate,
      request.endDate,
      request.stateCodes?.length ? request.stateCodes : undefined,
      request.messageTypes,
      request.reservedOnly === undefined ? undefined : request.reservedOnly ? '1' : '0',
      request.senderOnly,
      page,
      size,
      request.sortOrder ?? 'D',
      request.queryText,
      userId,
      request.channelSearchId,
      request.contentTypeCodes
    )
    return map.search(value)
  })
}

async function requestSearch(
  context: CallContext,
  corpNum: string,
  startDate: string,
  endDate: string,
  states: string[] | undefined,
  items: string[] | undefined,
  reserve: string | undefined,
  senderOnly: boolean | undefined,
  page: number | undefined,
  perPage: number | undefined,
  order: string | undefined,
  query: string | undefined,
  userId?: string,
  channel?: string,
  contentTypes?: string[]
): Promise<Spec.KakaoSearchApiModel> {
  required(startDate, '시작일자가 입력되지 않았습니다.')
  required(endDate, '종료일자가 입력되지 않았습니다.')
  if (!/^\d{8}$/.test(startDate) || !/^\d{8}$/.test(endDate)) throw invalid('조회일자 유형이 올바르지 않습니다.')
  if (states !== undefined && (!Array.isArray(states) || states.length === 0)) throw invalid('전송상태가 입력되지 않았습니다.')
  const params: Record<string, unknown> = {
    SDate: startDate,
    EDate: endDate,
    State: states?.join(','),
    Item: items?.join(','),
    ReserveYN: reserve,
    SenderOnly: senderOnly ? '1' : '0',
    Page: page,
    PerPage: perPage,
    Order: order,
    QString: query,
    PlusFriendID: channel,
    ContentType: contentTypes?.join(','),
  }
  const queryString = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => key + '=' + encodeURIComponent(String(value)))
    .join('&')
  return request(context, corpNum, '/KakaoTalk/Search?' + queryString, userId)
}
