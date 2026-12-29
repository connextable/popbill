import type * as Spec from '@connextable/popbill-spec'
import { documentPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 수집 XML 조회. */
export function getTaxInvoiceXml(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceDocumentInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceXmlResult> {
  return execute(client, options, 'homeTaxTaxInvoice.getTaxInvoiceXml', ['member', '111'], async (context) => {
    const userId = context.userId

    const value = await requestGetXML(context, request.businessNumber, request.confirmationNumber, userId)
    return { resultCode: value.ResultCode, resultMessage: value.Message, xml: value.retObject }
  })
}

function requestGetXML(
  context: CallContext,
  corpNum: string,
  confirmationNumber: string,
  userId?: string
): Promise<Spec.HomeTaxTaxInvoiceXmlApiResponse> {
  return request(context, corpNum, `${documentPath(confirmationNumber)}?T=xml`, userId)
}
