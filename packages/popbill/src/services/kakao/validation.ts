import { invalid } from '@/core/error'
import type { KakaoRecipient, KakaoFriendImage } from './types'
export function validateRecipients(recipients: KakaoRecipient[]): void {
  if (
    !Array.isArray(recipients) ||
    recipients.length < 1 ||
    recipients.some((receiver) => typeof receiver?.receiverPhoneNumber !== 'string' || !receiver.receiverPhoneNumber.trim())
  )
    throw invalid('수신자는 1건 이상이며 수신번호가 필요합니다.')
}
export function validateFriendImage(image: KakaoFriendImage): void {
  if (typeof image.filePath !== 'string' || !image.filePath.trim()) throw invalid('친구톡 이미지 파일 경로가 입력되지 않았습니다.')
}
