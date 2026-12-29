import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import type { KakaoBinaryFile } from '../types'
import { uploadImage } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function uploadBrandImageFromBinary(
  client: PopbillClient,
  request: DTO.KakaoImageBinaryRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoImage> {
  return execute(
    client,
    options,
    'kakao.uploadBrandImageFromBinary',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestUploadImageBinary(
        context,
        request.businessNumber,
        { fileName: request.fileName, fileData: request.fileData },
        userId
      )
      return map.image(value)
    }
  )
}

async function requestUploadImageBinary(
  context: CallContext,
  corpNum: string,
  files: KakaoBinaryFile,
  userId?: string
): Promise<Spec.KakaoImageApiModel> {
  return uploadImage(context, corpNum, 'Default', files, true, false, userId)
}
