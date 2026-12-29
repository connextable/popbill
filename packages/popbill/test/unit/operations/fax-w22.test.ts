import { expect, test, vi } from 'vitest'
import { createPopbillClient } from '@/core'
import * as files from '@/core/read-file'
import * as api from '@/services/fax'
import { wireCases } from './wire'

wireCases('fax-w22', api)

test('binds fax authorization to the member validated before reading attachments', async () => {
  const read = vi.spyOn(files, 'readAttachment').mockResolvedValue(Buffer.of(1))
  const fetch = vi.fn<typeof globalThis.fetch>().mockRejectedValue(new Error('fixture'))
  const client = createPopbillClient({ linkId: 'LINK', secretKey: 'c2VjcmV0', userId: 'operator', isTest: true, fetch })
  const request = {
    filePaths: ['fixture.pdf'],
    senderPhoneNumber: '01012345678',
    recipients: [{ phoneNumber: '01012345678' }],
    businessNumber: '1234567890',
  }
  try {
    const pending = api.sendFaxFromPaths(client, request)
    request.businessNumber = '9999999999'
    await expect(pending).rejects.toMatchObject({ stage: 'issue_token' })
    const body = fetch.mock.calls[0]?.[1]?.body
    if (typeof body !== 'string') throw new Error('Expected JSON token request')
    expect(JSON.parse(body)).toMatchObject({ access_id: '1234567890' })
  } finally {
    read.mockRestore()
  }
})
