import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { readImages } from '../read-images'
import { upload } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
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
      const value = await upload<Spec.KakaoImagesApiModel>(
        context,
        request.businessNumber,
        '/BMS/Upload/Image/CarouselCommerce',
        await readImages(context, request.businessNumber, request.filePaths),
        'images',
        context.userId
      )
      return value.result.map(map.image)
    }
  )
}
