import {
  getTaxCertificateRegistrationURL,
  getTaxCertificateExpirationDate,
  checkTaxCertificateValidation,
  getTaxCertificateInfo,
} from '@connextable/popbill/tax-invoice'
import type { MethodDefinition } from './types.ts'
import { summarizeAccessUrl, summarizeGenericObject, summarizeOperationResult } from '../utils/summarizers.ts'

export const CERTIFICATE_METHODS = {
  getTaxCertificateRegistrationURL: {
    description: '인증서 등록 URL 조회',
    async run(context, runner) {
      const input = { businessNumber: context.businessNumber }
      await runner.run('getTaxCertificateRegistrationURL', input, () => getTaxCertificateRegistrationURL(context.client, input), summarizeAccessUrl)
    },
  },

  getTaxCertificateExpirationDate: {
    description: '인증서 만료일 조회',
    async run(context, runner) {
      const input = { businessNumber: context.businessNumber }
      await runner.run('getTaxCertificateExpirationDate', input, () => getTaxCertificateExpirationDate(context.client, input), summarizeGenericObject)
    },
  },

  checkTaxCertificateValidation: {
    description: '인증서 유효성 점검',
    async run(context, runner) {
      const input = { businessNumber: context.businessNumber }
      await runner.run('checkTaxCertificateValidation', input, () => checkTaxCertificateValidation(context.client, input), summarizeOperationResult)
    },
  },

  getTaxCertificateInfo: {
    description: '인증서 정보 조회',
    async run(context, runner) {
      const input = { businessNumber: context.businessNumber }
      await runner.run('getTaxCertificateInfo', input, () => getTaxCertificateInfo(context.client, input), summarizeGenericObject)
    },
  },
} as const satisfies Record<string, MethodDefinition>
