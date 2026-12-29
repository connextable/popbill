import type { CallContext } from '@/core/execute'
import type { KakaoBinaryFile } from './types'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { escapeMultipartFileName, stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { validateCorpNum } from '@/core/validation'
import { required } from './common'

export async function upload<T>(
  context: CallContext,
  corpNum: string,
  uri: string,
  files: KakaoBinaryFile[],
  fieldName: 'image' | 'images' | 'file',
  userId?: string,
  form?: unknown
): Promise<T> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  if (files.length === 0) throw invalid('파일이 입력되지 않았습니다.')
  const boundary = '----POPBILL-KAKAO-' + randomUUID()
  const chunks: Buffer[] = [
    Buffer.from(
      '--' +
        boundary +
        '\r\nContent-Disposition: form-data; name="form"\r\n\r\n' +
        (form === undefined ? '' : stringifyWithoutEmptyValues(form)) +
        '\r\n'
    ),
  ]
  for (const file of files) {
    required(file.fileName, '파일명이 입력되지 않았습니다.')
    if (!Buffer.isBuffer(file.fileData)) throw invalid('파일 데이터가 입력되지 않았습니다.')
    const name = escapeMultipartFileName(path.basename(file.fileName))
    chunks.push(
      Buffer.from(
        '--' +
          boundary +
          '\r\nContent-Disposition: form-data; name="' +
          fieldName +
          '"; filename="' +
          name +
          '"\r\nContent-Type: application/octet-stream\r\n\r\n'
      ),
      file.fileData,
      Buffer.from('\r\n')
    )
  }
  chunks.push(Buffer.from('--' + boundary + '--\r\n'))
  return context.requestClient.requestJson<T>({
    corpNum,
    uri,
    userId,
    method: 'POST',
    body: Buffer.concat(chunks),
    contentType: 'multipart/form-data;charset=utf-8; boundary=' + boundary,
  })
}
export async function uploadImage<T>(
  context: CallContext,
  corpNum: string,
  kind: string,
  value: string | string[] | KakaoBinaryFile | KakaoBinaryFile[],
  binary: boolean,
  multiple: boolean,
  userId?: string
): Promise<T> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  const inputs = Array.isArray(value) ? value : [value]
  const files: KakaoBinaryFile[] = []
  for (const input of inputs) {
    if (binary) {
      if (!input || typeof input === 'string') throw invalid('파일이 입력되지 않았습니다.')
      files.push(input)
    } else {
      required(input, '이미지 파일 경로가 입력되지 않았습니다.')
      files.push({ fileName: input, fileData: await (await import('@/core/read-file')).readAttachment(input, context.signal) })
    }
  }
  return upload<T>(context, corpNum, '/BMS/Upload/Image/' + kind, files, multiple ? 'images' : 'image', userId)
}
