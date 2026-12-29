import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import type { KakaoButtons, KakaoReceivers } from './wire-types'

export function receivers(value: KakaoReceivers): Spec.KakaoLegacyReceiverApiModel[] {
  const list = Array.isArray(value) ? value : [value]
  if (list.length === 0 || list.some((item) => !item || !item.rcv)) throw invalid('수신자 정보가 올바르지 않습니다.')
  return list.map(({ rcv, rcvnm, msg, altsjt, altmsg, interOPRefKey, btns, emphasizeTitle }) => ({
    rcv,
    rcvnm,
    msg,
    altsjt,
    altmsg,
    interOPRefKey,
    btns,
    emphasizeTitle,
  }))
}
export function buttons(value?: KakaoButtons): Spec.KakaoButtonApiModel[] {
  return (value === undefined ? [] : Array.isArray(value) ? value : [value]).map(({ t, n, u1, u2, tg, telNum }) => ({ t, n, u1, u2, tg, telNum }))
}
