import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { uploadImage } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function uploadBrandCarouselCommerceImageFromPath(
  client: PopbillClient,
  request: DTO.KakaoImagePathsRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoImage[]> {
  return execute(
    client,
    options,
    'kakao.uploadBrandCarouselCommerceImageFromPath',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestUploadCarouselCommerceImage(context, request.businessNumber, [...request.filePaths], userId)
      return value.result.map(map.image)
    }
  )
}

async function requestUploadCarouselCommerceImage(
  context: CallContext,
  corpNum: string,
  files: string | string[],
  userId?: string
): Promise<Spec.KakaoImagesApiModel> {
  return uploadImage(context, corpNum, 'CarouselCommerce', files, false, true, userId)
}
