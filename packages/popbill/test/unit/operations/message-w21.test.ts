import { expect, test, vi } from 'vitest'
import { createPopbillClient } from '@/core'
import * as files from '@/core/read-file'
import * as api from '@/services/message'
import { wireCases } from './wire'

wireCases('message-w21', api)

test('validates MMS input before I/O and uses the validated path across asynchronous module loading', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
  const read = vi.spyOn(files, 'readAttachment').mockRejectedValue(new Error('fixture'))
  const client = createPopbillClient({ linkId: 'LINK', secretKey: 'c2VjcmV0', userId: 'operator', isTest: true, fetch })
  const sms = { senderNumber: '01012345678', recipients: [{ receiverNumber: '01012345678' }], body: 'fixture', businessNumber: '1234567890' }
  const image = { filePath: 'initial.jpg' }
  try {
    const mixed = { ...image, fileName: 'mixed.jpg', fileData: Buffer.from('fixture') } as unknown as typeof image
    await expect(api.sendImageMessage(client, { ...sms, image: mixed })).rejects.toMatchObject({ stage: 'validate_input' })
    expect(read).not.toHaveBeenCalled()
    const pending = api.sendImageMessage(client, { ...sms, image })
    image.filePath = 'other.jpg'
    await expect(pending).rejects.toThrow('fixture')
    expect(read).toHaveBeenCalledWith('initial.jpg', undefined)
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    read.mockRestore()
  }
})
