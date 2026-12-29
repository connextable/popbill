import type { MessageRecipientApiModel, MessageSendApiBody } from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import type { MessageRecipientInput, SendMessageRequest } from '../types'
export function mapMessageRecipient(input: MessageRecipientInput): MessageRecipientApiModel {
  return {
    snd: input.senderNumber,
    sndnm: input.senderName,
    rcv: input.receiverNumber,
    rcvnm: input.receiverName,
    msg: input.body,
    sjt: input.subject,
    interOPRefKey: input.referenceKey,
  }
}
export function mapMessage(input: SendMessageRequest): MessageSendApiBody {
  if (!Array.isArray(input.recipients) || !input.recipients.length || input.recipients.some((item) => !item || typeof item !== 'object'))
    throw invalid('문자정보가 입력되지 않았습니다.')
  return {
    requestNum: input.requestNumber,
    snd: input.senderNumber,
    sndnm: input.senderName ?? '',
    msgs: input.recipients.map(mapMessageRecipient),
    subject: input.subject ?? '',
    content: input.body,
    adsYN: input.isAdvertisement ?? false,
    sndDT: input.reservedAt,
  }
}
