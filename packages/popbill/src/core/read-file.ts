import { readFile } from 'node:fs/promises'
import { throwIfRequestAborted } from '@connextable/popbill-runtime/client'

export async function readAttachment(filePath: string, signal?: AbortSignal) {
  throwIfRequestAborted(signal)
  try {
    return await readFile(filePath, { signal })
  } catch (error) {
    throwIfRequestAborted(signal)
    throw error
  }
}
