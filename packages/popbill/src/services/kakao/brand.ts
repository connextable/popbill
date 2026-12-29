import type { CallContext } from '@/core/execute'
import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { request } from './common'

const BRAND_CHANNEL_FIELDS = ['plusFriendID', 'targeting', 'adultYN'] as const
const BRAND_SEND_OPTIONS = ['unsubscribeNo', 'altYN', 'sendNum', 'altSubject', 'altContent', 'altUnsubscribeNo', 'reserveDT', 'requestNum'] as const
const BRAND_DECORATION_FIELDS = ['coupon', 'btns'] as const
/** Each content type keeps its documented wire fields; shared options have one definition. */
const BRAND_FIELDS = {
  Text: [...BRAND_CHANNEL_FIELDS, 'content', ...BRAND_DECORATION_FIELDS, ...BRAND_SEND_OPTIONS],
  Image: [...BRAND_CHANNEL_FIELDS, 'imageUrl', 'imageLink', 'content', ...BRAND_DECORATION_FIELDS, ...BRAND_SEND_OPTIONS],
  WideImage: [...BRAND_CHANNEL_FIELDS, 'imageUrl', 'imageLink', 'content', ...BRAND_DECORATION_FIELDS, ...BRAND_SEND_OPTIONS],
  WideList: [...BRAND_CHANNEL_FIELDS, 'header', 'item', ...BRAND_DECORATION_FIELDS, ...BRAND_SEND_OPTIONS],
  CarouselFeed: [...BRAND_CHANNEL_FIELDS, 'carousel', 'tail', ...BRAND_SEND_OPTIONS],
  Commerce: [...BRAND_CHANNEL_FIELDS, 'imageUrl', 'imageLink', 'addContent', 'commerce', ...BRAND_DECORATION_FIELDS, ...BRAND_SEND_OPTIONS],
  CarouselCommerce: [...BRAND_CHANNEL_FIELDS, 'head', 'carousel', 'tail', ...BRAND_SEND_OPTIONS],
  Variable: [
    'templateCode',
    'targeting',
    'contentVariable',
    'buttonVariable',
    'couponVariable',
    'commerceVariable',
    'carouselVariable',
    ...BRAND_SEND_OPTIONS,
  ],
} as const satisfies Record<string, readonly (keyof Spec.KakaoBrandMessageApiModel)[]>
export type BrandKind = keyof typeof BRAND_FIELDS
export async function sendBrand(
  context: CallContext,
  kind: BrandKind,
  corpNum: string,
  message: Spec.KakaoBrandMessageApiModel,
  userId?: string
): Promise<string> {
  if (!message || typeof message !== 'object') throw invalid('브랜드 메시지 정보가 입력되지 않았습니다.')
  const body = Object.fromEntries(BRAND_FIELDS[kind].map((key) => [key, message[key]]))
  return (await request<Spec.KakaoReceiptApiResponse>(context, corpNum, '/BMS/' + kind, userId, 'POST', { ...body, msgs: message.receivers }))
    .receiptNum
}
