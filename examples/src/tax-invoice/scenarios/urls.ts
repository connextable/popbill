import {
  getTaxInvoiceBoxURL,
  getInvoicePopupURL,
  getInvoiceViewURL,
  getSupplierInvoicePrintURL,
  getBuyerInvoicePrintURL,
  getBulkInvoicePrintURL,
  getInvoiceMailURL,
  getInvoicePDFURL,
  getSealAndAttachmentRegistrationURL,
} from '@connextable/popbill/tax-invoice'
import type { ExampleContext, Runner, ScenarioDefinition } from '../types.ts'
import { ensureIssuedInvoice } from '../workflows/invoice.ts'
import { summarizeAccessUrl } from '../utils/summarizers.ts'

export const urlsScenario: ScenarioDefinition = {
  description: '문서함/팝업/보기/인쇄/PDF/메일/인감등록 URL',
  async run(context: ExampleContext, runner: Runner): Promise<void> {
    const managementKey = await ensureIssuedInvoice(context, runner, 'URL')
    if (!managementKey) {
      return
    }

    const documentInput = {
      businessNumber: context.businessNumber,
      invoiceDocumentKeyType: context.invoiceDocumentKeyType,
      invoiceManagementKey: managementKey,
    }

    const bulkInput = {
      businessNumber: context.businessNumber,
      invoiceDocumentKeyType: context.invoiceDocumentKeyType,
      invoiceManagementKeys: [managementKey],
    }

    await runner.run(
      'getTaxInvoiceBoxURL',
      {
        businessNumber: context.businessNumber,
        taxInvoiceBoxScope: 'TBOX',
      },
      () =>
        getTaxInvoiceBoxURL(context.client, {
          businessNumber: context.businessNumber,
          taxInvoiceBoxScope: 'TBOX',
        }),
      summarizeAccessUrl
    )

    await runner.run('getInvoicePopupURL', documentInput, () => getInvoicePopupURL(context.client, documentInput), summarizeAccessUrl)
    await runner.run('getInvoiceViewURL', documentInput, () => getInvoiceViewURL(context.client, documentInput), summarizeAccessUrl)
    await runner.run('getSupplierInvoicePrintURL', documentInput, () => getSupplierInvoicePrintURL(context.client, documentInput), summarizeAccessUrl)
    await runner.run('getBuyerInvoicePrintURL', documentInput, () => getBuyerInvoicePrintURL(context.client, documentInput), summarizeAccessUrl)
    await runner.run('getBulkInvoicePrintURL', bulkInput, () => getBulkInvoicePrintURL(context.client, bulkInput), summarizeAccessUrl)
    await runner.run('getInvoiceMailURL', documentInput, () => getInvoiceMailURL(context.client, documentInput), summarizeAccessUrl)
    await runner.run('getInvoicePDFURL', documentInput, () => getInvoicePDFURL(context.client, documentInput), summarizeAccessUrl)
    await runner.run(
      'getSealAndAttachmentRegistrationURL',
      { businessNumber: context.businessNumber },
      () =>
        getSealAndAttachmentRegistrationURL(context.client, {
          businessNumber: context.businessNumber,
        }),
      summarizeAccessUrl
    )
  },
}
