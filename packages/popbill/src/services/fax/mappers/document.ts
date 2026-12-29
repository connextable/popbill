import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import { requiredText, validateBusinessNumber } from '../common'
import type { FaxRecipient, FaxResendOverrides, FaxSendInput } from '../types'
export function mapFaxRecipients(recipients: readonly FaxRecipient[]): Spec.FaxReceiverApiModel[] {
  if (!Array.isArray(recipients) || !recipients.length) throw invalid('수신자 정보가 입력되지 않았습니다.')
  return recipients.map((recipient: FaxRecipient) => {
    requiredText(recipient?.phoneNumber, '수신번호가 입력되지 않았습니다.')
    return { rcv: recipient.phoneNumber, rcvnm: recipient.name, interOPRefKey: recipient.partnerReferenceKey }
  })
}
export function mapFaxSendInput(input: FaxSendInput, files: readonly unknown[]): Spec.FaxSendApiModel {
  validateBusinessNumber(input.businessNumber)
  requiredText(input.senderPhoneNumber, '발신번호가 입력되지 않았습니다.')
  const rcvs = mapFaxRecipients(input.recipients)
  if (!Array.isArray(files) || files.length < 1 || files.length > 30) throw invalid('전송할 파일은 1개 이상 30개 이하로 입력해야 합니다.')
  return {
    requestNum: input.requestNumber,
    snd: input.senderPhoneNumber,
    sndnm: input.senderName,
    rcvs,
    fCnt: files.length,
    title: input.title,
    adsYN: input.isAdvertisement,
    sndDT: input.scheduledAt,
  }
}
export function mapFaxResendInput(input: FaxResendOverrides): Spec.FaxResendApiModel {
  return {
    requestNum: input.newRequestNumber,
    snd: input.senderPhoneNumber,
    sndnm: input.senderName,
    rcvs: input.recipients === undefined ? undefined : mapFaxRecipients(input.recipients),
    title: input.title,
    sndDT: input.scheduledAt,
  }
}
