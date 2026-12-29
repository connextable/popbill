import type { CallContext } from '@/core/execute'
import type * as Spec from '@connextable/popbill-spec'
import type { KakaoButtons, KakaoReceivers } from './wire-types'
import { required, request } from './common'
import { buttons, receivers } from './recipients'

export async function sendNotification(
  context: CallContext,
  corpNum: string,
  templateCode: string,
  sender: string | undefined,
  content: string | undefined,
  altSubject: string | undefined,
  altContent: string | undefined,
  altSendType: string | undefined,
  sendAt: string | undefined,
  recipients: KakaoReceivers,
  userId?: string,
  requestNum?: string,
  btns?: KakaoButtons,
  emphasizeTitle?: string
): Promise<string> {
  required(templateCode, '템플릿 코드가 입력되지 않았습니다.')
  const msgs = receivers(recipients).map((item) => ({ ...item, emphasizeTitle: item.emphasizeTitle ?? emphasizeTitle }))
  return (
    await request<Spec.KakaoReceiptApiResponse>(context, corpNum, '/ATS', userId, 'POST', {
      templateCode,
      snd: sender,
      content,
      altSubject,
      altContent,
      altSendType,
      sndDT: sendAt,
      requestNum,
      msgs,
      btns: buttons(btns),
    })
  ).receiptNum
}
