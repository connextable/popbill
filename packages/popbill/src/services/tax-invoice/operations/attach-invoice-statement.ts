import * as responseMappers from '../mappers/response'
import { normalizeStatementItemCode } from '../settings'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 전자명세서를 첨부합니다. */
export function attachInvoiceStatement(
  client: PopbillClient,
  request: DTO.AttachInvoiceStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.attachInvoiceStatement', ['member', '110'], async (context) => {
    const statementItemCode = normalizeStatementItemCode(request.statementItemCode)
    const taxInvoiceApiResponse = await requestAttachStatement(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      statementItemCode,
      request.statementManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestAttachStatement(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  subItemCode: number,
  subMgtKey: string,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  if (!Number.isInteger(subItemCode)) {
    throw invalid('첨부할 전자명세서코드가 입력되지 않았습니다.')
  }

  if (!subMgtKey) {
    throw invalid('첨부할 전자명세서 문서번호가 입력되지 않았습니다.')
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}/AttachStmt`,
    corpNum,
    userId,
    method: 'POST',
    body: stringifyWithoutEmptyValues({
      ItemCode: subItemCode,
      MgtKey: subMgtKey,
    }),
  })
}
