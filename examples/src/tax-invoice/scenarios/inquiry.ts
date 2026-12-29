import {
  getInvoiceInfo,
  getInvoicesInfo,
  getInvoiceDetailInfo,
  checkInvoiceManagementKeyInUse,
  getInvoiceXML,
  getInvoiceLogs,
} from '@connextable/popbill/tax-invoice'
import type { ExampleContext, Runner, ScenarioDefinition } from '../types.ts'
import { ensureIssuedInvoice } from '../workflows/invoice.ts'
import { summarizeArrayLength, summarizeDocumentOutput, summarizeInvoiceInfo, summarizeKeyUsage, summarizeXmlOutput } from '../utils/summarizers.ts'

export const inquiryScenario: ScenarioDefinition = {
  description: '상태조회/다건조회/상세조회/XML/로그/관리번호사용여부',
  async run(context: ExampleContext, runner: Runner): Promise<void> {
    const managementKey = await ensureIssuedInvoice(context, runner, 'INQ')
    if (!managementKey) {
      return
    }

    const documentInput = {
      businessNumber: context.businessNumber,
      invoiceDocumentKeyType: context.invoiceDocumentKeyType,
      invoiceManagementKey: managementKey,
    }

    await runner.run('getInvoiceInfo', documentInput, () => getInvoiceInfo(context.client, documentInput), summarizeInvoiceInfo)

    const infosInput = {
      businessNumber: context.businessNumber,
      invoiceDocumentKeyType: context.invoiceDocumentKeyType,
      invoiceManagementKeys: [managementKey],
    }
    await runner.run('getInvoicesInfo', infosInput, () => getInvoicesInfo(context.client, infosInput), summarizeArrayLength)

    await runner.run('getInvoiceDetailInfo', documentInput, () => getInvoiceDetailInfo(context.client, documentInput), summarizeDocumentOutput)

    await runner.run(
      'checkInvoiceManagementKeyInUse',
      documentInput,
      () => checkInvoiceManagementKeyInUse(context.client, documentInput),
      summarizeKeyUsage
    )

    await runner.run('getInvoiceXML', documentInput, () => getInvoiceXML(context.client, documentInput), summarizeXmlOutput)

    await runner.run('getInvoiceLogs', documentInput, () => getInvoiceLogs(context.client, documentInput), summarizeArrayLength)
  },
}
