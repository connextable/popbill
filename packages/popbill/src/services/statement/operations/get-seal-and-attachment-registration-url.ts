import * as mappers from '../mappers/response'
import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인감 및 첨부서류 등록 URL을 조회합니다. */
export function getSealAndAttachmentRegistrationURL(
  client: PopbillClient,
  request: DTO.GetStatementSealAndAttachmentRegistrationURLInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementAccessUrl> {
  return execute(
    client,
    options,
    'statement.getSealAndAttachmentRegistrationURL',
    ['member', '121', '122', '123', '124', '125', '126'],
    async (context) => {
      const userId = context.userId

      return mappers.mapStatementAccessUrl(await requestGetSealUrl(context, request.businessNumber, userId))
    }
  )
}

async function requestGetSealUrl(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, '/Member?TG=SEAL', userId)
}
