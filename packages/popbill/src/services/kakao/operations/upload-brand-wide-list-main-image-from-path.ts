import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { uploadImage } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function uploadBrandWideListMainImageFromPath(
  client: PopbillClient,
  request: DTO.KakaoImagePathRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoImage> {
  return execute(
    client,
    options,
    'kakao.uploadBrandWideListMainImageFromPath',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestUploadWideListMainImage(context, request.businessNumber, request.filePath, userId)
      return map.image(value)
    }
  )
}

async function requestUploadWideListMainImage(
  context: CallContext,
  corpNum: string,
  files: string,
  userId?: string
): Promise<Spec.KakaoImageApiModel> {
  return uploadImage(context, corpNum, 'WideList/Main', files, false, false, userId)
}
