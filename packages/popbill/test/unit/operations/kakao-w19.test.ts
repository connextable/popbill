import { expect, test, vi } from 'vitest'
import { createPopbillClient } from '@/core'
import * as files from '@/core/read-file'
import * as api from '@/services/kakao'
import { wireCases } from './wire'

wireCases('kakao-w19', api)

test('snapshots all image paths before reading the first file', async () => {
  const read = vi.spyOn(files, 'readAttachment').mockResolvedValueOnce(Buffer.of(1)).mockRejectedValueOnce(new Error('fixture'))
  const fetch = vi.fn<typeof globalThis.fetch>()
  const client = createPopbillClient({ linkId: 'LINK', secretKey: 'c2VjcmV0', userId: 'operator', isTest: true, fetch })
  const request = { businessNumber: '1234567890', filePaths: ['first.jpg', 'second.jpg'] }
  try {
    const pending = api.uploadBrandCarouselCommerceImageFromPath(client, request)
    request.filePaths[1] = 'other.jpg'
    await expect(pending).rejects.toThrow('fixture')
    expect(read.mock.calls.map(([path]) => path)).toEqual(['first.jpg', 'second.jpg'])
    expect(fetch).not.toHaveBeenCalled()
  } finally {
    read.mockRestore()
  }
})
