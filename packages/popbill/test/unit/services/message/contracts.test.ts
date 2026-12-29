import { mockClient } from '../client'
import { mapSentMessage } from '@/services/message/mappers/response'
import { getSenderNumbers } from '@/services/message'
it('normalizes the documented null sender memo', async () => {
  const { client } = mockClient([[{ number: '07012345678', representYN: false, state: 1, memo: null }]])
  expect(await getSenderNumbers(client, { businessNumber: '1234567890' })).toEqual([
    { number: '07012345678', isRepresentative: false, stateCode: 1, memo: undefined },
  ])
})
it('preserves all result fields and zero result codes', () => {
  expect(
    mapSentMessage({
      subject: '제목',
      content: '내용',
      sendNum: '1',
      senderName: '발신',
      receiveNum: '2',
      receiveName: '수신',
      receiptDT: '1',
      sendDT: '2',
      resultDT: '3',
      reserveDT: '4',
      state: 0,
      result: 0,
      type: 'SMS',
      tranNet: 'SKT',
      receiptNum: 'R',
      requestNum: 'Q',
      interOPRefKey: 'I',
    })
  ).toEqual({
    subject: '제목',
    body: '내용',
    senderNumber: '1',
    senderName: '발신',
    receiverNumber: '2',
    receiverName: '수신',
    receivedAt: '1',
    sentAt: '2',
    resultReceivedAt: '3',
    reservedAt: '4',
    stateCode: '0',
    resultCode: '0',
    messageType: 'SMS',
    carrierName: 'SKT',
    receiptNumber: 'R',
    requestNumber: 'Q',
    referenceKey: 'I',
  })
})
