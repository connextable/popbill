import * as responseMappers from '../mappers/response'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서 XML 정보를 조회합니다. */
export function getInvoiceXML(
  client: PopbillClient,
  request: DTO.TaxInvoiceDocumentRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceXmlResult> {
  return execute(client, options, 'taxInvoice.getInvoiceXML', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetXml(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceXmlResult(taxInvoiceApiResponse)
  })
}

async function requestGetXml(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string
): Promise<Spec.TaxInvoiceGetXmlApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  return context.requestClient.requestJson<Spec.TaxInvoiceGetXmlApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}?XML`,
    corpNum,
    userId,
    method: 'GET',
  })
}
