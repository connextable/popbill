import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import type { KakaoBinaryFile } from '../types'
import { uploadImage } from '../upload'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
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
      const userId = context.userId

      const value = await requestUploadCarouselCommerceImageBinary(
        context,
        request.businessNumber,
        request.files.map((file) => ({ fileName: file.fileName, fileData: file.fileData })),
        userId
      )
      return value.result.map(map.image)
    }
  )
}

async function requestUploadCarouselCommerceImageBinary(
  context: CallContext,
  corpNum: string,
  files: KakaoBinaryFile | KakaoBinaryFile[],
  userId?: string
): Promise<Spec.KakaoImagesApiModel> {
  return uploadImage(context, corpNum, 'CarouselCommerce', files, true, true, userId)
}
