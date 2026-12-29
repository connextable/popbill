import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { upload } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function uploadBrandCarouselCommerceImageFromBinary(
  client: PopbillClient,
  request: DTO.KakaoImagesBinaryRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoImage[]> {
  return execute(
    client,
    options,
    'kakao.uploadBrandCarouselCommerceImageFromBinary',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const value = await upload<Spec.KakaoImagesApiModel>(
        context,
        request.businessNumber,
        '/BMS/Upload/Image/CarouselCommerce',
        request.files,
        'images',
        context.userId
      )
      return value.result.map(map.image)
    }
  )
}
