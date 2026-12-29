import type { CallContext } from '@/core/execute'
import type * as Spec from '@connextable/popbill-spec'
import { validateCorpNum } from '@/core/validation'
import type { KakaoButtons, KakaoReceivers } from './wire-types'
import { required } from './common'
import { buttons, receivers } from './recipients'
import { upload } from './upload'
import { readAttachment } from '@/core/read-file'

export async function sendFriendImage(
  context: CallContext,
  corpNum: string,
  channel: string,
  sender: string | undefined,
  content: string | undefined,
  altSubject: string | undefined,
  altContent: string | undefined,
  altSendType: string | undefined,
  sendAt: string | undefined,
  advertising: boolean | undefined,
  recipients: KakaoReceivers,
  btns: KakaoButtons | undefined,
  userId: string | undefined,
  requestNum: string | undefined,
  imageUrl: string | undefined,
  filePath: string
): Promise<string> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  required(channel, '카카오톡 검색용 아이디가 입력되지 않았습니다.')
  const body = {
    plusFriendID: channel,
    snd: sender,
    content,
    altSubject,
    altContent,
    altSendType,
    sndDT: sendAt,
    adsYN: advertising,
    requestNum,
    msgs: receivers(recipients),
    btns: buttons(btns),
    imageURL: imageUrl,
  }

  return (
    await upload<Spec.KakaoReceiptApiResponse>(
      context,
      corpNum,
      '/FMS',
      [{ fileName: filePath, fileData: await readAttachment(filePath, context.signal) }],
      'file',
      userId,
      body
    )
  ).receiptNum
}
