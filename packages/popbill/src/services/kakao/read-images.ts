import { invalid } from '@/core/error'
import type { CallContext } from '@/core/execute'
import { readAttachment } from '@/core/read-file'
import { validateCorpNum } from '@/core/validation'
import { required } from './common'
import type { KakaoBinaryFile } from './types'
export async function readImages(context: CallContext, businessNumber: string, paths: readonly string[]) {
  const error = validateCorpNum(businessNumber)
  if (error) throw error
  if (!Array.isArray(paths) || !paths.length) throw invalid('파일이 입력되지 않았습니다.')
  const filePaths = [...paths]
  for (const path of filePaths) required(path, '이미지 파일 경로가 입력되지 않았습니다.')
  const files: KakaoBinaryFile[] = []
  for (const fileName of filePaths) files.push({ fileName, fileData: await readAttachment(fileName, context.signal) })
  return files
}
