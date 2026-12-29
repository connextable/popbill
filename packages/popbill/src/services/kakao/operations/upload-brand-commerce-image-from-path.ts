import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { readImages } from '../read-images'
import { upload } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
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
      const value = await upload<Spec.KakaoImageApiModel>(
        context,
        request.businessNumber,
        '/BMS/Upload/Image/Commerce',
        await readImages(context, request.businessNumber, [request.filePath]),
        'image',
        context.userId
      )
      return map.image(value)
    }
  )
}
