import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { upload } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function uploadBrandCommerceImageFromBinary(
  client: PopbillClient,
  request: DTO.KakaoImageBinaryRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoImage> {
  return execute(
    client,
    options,
    'kakao.uploadBrandCommerceImageFromBinary',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const value = await upload<Spec.KakaoImageApiModel>(
        context,
        request.businessNumber,
        '/BMS/Upload/Image/Commerce',
        [request],
        'image',
        context.userId
      )
      return map.image(value)
    }
  )
}
