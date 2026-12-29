import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { uploadImage } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function uploadBrandCommerceImageFromPath(
  client: PopbillClient,
  request: DTO.KakaoImagePathRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoImage> {
  return execute(
    client,
    options,
    'kakao.uploadBrandCommerceImageFromPath',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestUploadCommerceImage(context, request.businessNumber, request.filePath, userId)
      return map.image(value)
    }
  )
}

async function requestUploadCommerceImage(context: CallContext, corpNum: string, files: string, userId?: string): Promise<Spec.KakaoImageApiModel> {
  return uploadImage(context, corpNum, 'Commerce', files, false, false, userId)
}
