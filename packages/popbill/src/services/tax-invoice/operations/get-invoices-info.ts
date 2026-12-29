import * as responseMappers from '../mappers/response'
import { validateMgtKeyList } from '../validation'
import { validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서 다건의 상태 요약정보를 조회합니다. */
export function getInvoicesInfo(
  client: PopbillClient,
  request: DTO.GetInvoicesInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceInfo[]> {
  return execute(client, options, 'taxInvoice.getInvoicesInfo', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetInfos(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKeys,
      context.userId
    )

    return responseMappers.mapTaxInvoiceInfos(taxInvoiceApiResponse)
  })
}

async function requestGetInfos(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKeyList: string[],
  userId: string
): Promise<Spec.TaxInvoiceGetInfosApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType)

  const mgtKeyListError = validateMgtKeyList(mgtKeyList)
  if (mgtKeyListError) {
    throw mgtKeyListError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceGetInfosApiResponse>({
    uri: `/Taxinvoice/${keyType}`,
    corpNum,
    userId,
    method: 'POST',
    body: JSON.stringify(mgtKeyList),
  })
}
