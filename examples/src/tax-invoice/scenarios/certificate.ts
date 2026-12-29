import {
  getTaxCertificateRegistrationURL,
  getTaxCertificateExpirationDate,
  checkTaxCertificateValidation,
  getTaxCertificateInfo,
} from '@connextable/popbill/tax-invoice'
import type { ExampleContext, Runner, ScenarioDefinition } from '../types.ts'
import { summarizeAccessUrl, summarizeGenericObject, summarizeOperationResult } from '../utils/summarizers.ts'

export const certificateScenario: ScenarioDefinition = {
  description: '인증서 URL/만료일/유효성/인증서정보',
  async run(context: ExampleContext, runner: Runner): Promise<void> {
    const businessInput = {
      businessNumber: context.businessNumber,
    }

    await runner.run(
      'getTaxCertificateRegistrationURL',
      businessInput,
      () => getTaxCertificateRegistrationURL(context.client, businessInput),
      summarizeAccessUrl
    )
    await runner.run(
      'getTaxCertificateExpirationDate',
      businessInput,
      () => getTaxCertificateExpirationDate(context.client, businessInput),
      summarizeGenericObject
    )
    await runner.run(
      'checkTaxCertificateValidation',
      businessInput,
      () => checkTaxCertificateValidation(context.client, businessInput),
      summarizeOperationResult
    )
    await runner.run('getTaxCertificateInfo', businessInput, () => getTaxCertificateInfo(context.client, businessInput), summarizeGenericObject)
  },
}
