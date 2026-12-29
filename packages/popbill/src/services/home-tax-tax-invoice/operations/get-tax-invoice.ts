import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { documentPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 수집 상세 조회. */
export function getTaxInvoice(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceDocumentInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceDocument> {
  return execute(client, options, 'homeTaxTaxInvoice.getTaxInvoice', ['member', '111'], async (context) => {
    const userId = context.userId

    return mappers.mapDocument(await requestGetTaxinvoice(context, request.businessNumber, request.confirmationNumber, userId))
  })
}

function requestGetTaxinvoice(
  context: CallContext,
  corpNum: string,
  confirmationNumber: string,
  userId?: string
): Promise<Spec.HomeTaxTaxInvoiceApiModel> {
  return request(context, corpNum, `${documentPath(confirmationNumber)}`, userId)
}
