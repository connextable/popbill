import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { encodePathSegment, validateRequiredTaxinvoiceInputs, validateTaxinvoiceKeyTypeAllowed } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 저장된 문서를 발행합니다. */
export function issueInvoice(
  client: PopbillClient,
  request: DTO.IssueInvoiceInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceIssueResult> {
  return execute(client, options, 'taxInvoice.issueInvoice', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestIssue(context, request.businessNumber, request.invoiceDocumentKeyType, request.invoiceManagementKey, {
      forceIssue: request.forceIssue ?? false,
      memo: request.historyMemo ?? '',
      emailSubject: request.emailSubject ?? '',
      userId: context.userId,
    })

    return responseMappers.mapTaxInvoiceIssueResult(taxInvoiceApiResponse)
  })
}

async function requestIssue(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  options: { forceIssue: boolean; memo: string; emailSubject: string; userId: string }
): Promise<Spec.TaxInvoiceIssueApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)
  validateTaxinvoiceKeyTypeAllowed(keyType, ['SELL', 'TRUSTEE'])

  return context.requestClient.requestJson<Spec.TaxInvoiceIssueApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}`,
    corpNum,
    userId: options.userId,
    method: 'ISSUE',
    body: stringifyWithoutEmptyValues({
      memo: options.memo,
      emailSubject: options.emailSubject,
      forceIssue: options.forceIssue,
    }),
  })
}
