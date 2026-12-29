import { validateCorpNum } from '@/core/validation'
import { documentPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function downloadCashbillPDF(client: PopbillClient, request: DTO.DownloadCashbillPDFInput, options?: PopbillCallOptions): Promise<Buffer> {
  return execute(client, options, 'cashbill.downloadCashbillPDF', ['member', '140'], async (context) => {
    const userId = context.userId

    return requestGetPdf(context, request.businessNumber, request.managementKey, userId)
  })
}

async function requestGetPdf(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<Buffer> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  const bytes = await context.requestClient.requestBinary({ corpNum, uri: `${documentPath(mgtKey)}?PDF`, userId })
  return Buffer.from(bytes)
}
