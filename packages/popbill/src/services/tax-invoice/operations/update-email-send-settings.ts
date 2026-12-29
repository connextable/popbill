import * as responseMappers from '../mappers/response'
import { normalizeEmailType } from '../settings'
import { validateCorpNum, validateEmailSendYn, validateEmailType } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 이메일 발송설정을 수정합니다. */
export function updateEmailSendSettings(
  client: PopbillClient,
  request: DTO.UpdateEmailSendSettingsInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.updateEmailSendSettings', ['member', '110'], async (context) => {
    const emailType = normalizeEmailType(request.emailType)
    const taxInvoiceApiResponse = await requestUpdateEmailConfig(context, request.businessNumber, emailType, request.sendEnabled, context.userId)

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestUpdateEmailConfig(
  context: CallContext,
  corpNum: string,
  emailType: string,
  sendYN: boolean,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const emailTypeError = validateEmailType(emailType)
  if (emailTypeError) {
    throw emailTypeError
  }

  const sendYnError = validateEmailSendYn(sendYN)
  if (sendYnError) {
    throw sendYnError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: `/Taxinvoice/EmailSendConfig?EmailType=${encodeURIComponent(emailType)}&SendYN=${String(sendYN)}`,
    corpNum,
    userId,
    method: 'POST',
  })
}
