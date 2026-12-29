import {
  attachFileFromPath,
  attachFileFromBinary,
  getAttachedFiles,
  deleteAttachedFile,
  attachInvoiceStatement,
  detachInvoiceStatement,
  assignInvoiceManagementKey,
} from '@connextable/popbill/tax-invoice'
import { createManagementKey, createTempAttachmentFile } from '../taxinvoice-fixtures.ts'
import type { ExampleContext, Runner, ScenarioDefinition } from '../types.ts'
import { createDraftInvoice } from '../workflows/invoice.ts'
import { logWarn } from '../utils/log.ts'
import { summarizeArrayLength, summarizeOperationResult } from '../utils/summarizers.ts'

export const attachmentScenario: ScenarioDefinition = {
  description: '파일첨부(path,binary)/첨부목록/첨부삭제/명세서첨부/문서번호할당',
  async run(context: ExampleContext, runner: Runner): Promise<void> {
    const managementKey = await createDraftInvoice(context, runner, 'ATT')
    if (!managementKey) {
      return
    }

    const documentInput = {
      businessNumber: context.businessNumber,
      invoiceDocumentKeyType: context.invoiceDocumentKeyType,
      invoiceManagementKey: managementKey,
    }

    const filePath = await createTempAttachmentFile(managementKey)

    const attachFromPathInput = {
      ...documentInput,
      displayName: 'examples-attach-path.txt',
      filePath,
    }
    await runner.run(
      'attachFileFromPath',
      attachFromPathInput,
      () => attachFileFromPath(context.client, attachFromPathInput),
      summarizeOperationResult
    )

    const attachFromBinaryInput = {
      ...documentInput,
      fileName: 'examples-attach-binary.txt',
      fileData: Buffer.from(`examples binary attachment ${managementKey}`, 'utf8'),
    }
    await runner.run(
      'attachFileFromBinary',
      {
        ...attachFromBinaryInput,
        fileData: `<Buffer ${attachFromBinaryInput.fileData.length} bytes>`,
      },
      () => attachFileFromBinary(context.client, attachFromBinaryInput),
      summarizeOperationResult
    )

    const filesResult = await runner.run(
      'getAttachedFiles',
      documentInput,
      () => getAttachedFiles(context.client, documentInput),
      summarizeArrayLength
    )

    if (filesResult.ok && Array.isArray(filesResult.value) && filesResult.value.length > 0) {
      const fileIdentifier = filesResult.value.find((file) => typeof file.fileIdentifier === 'string')?.fileIdentifier

      if (fileIdentifier) {
        const deleteAttachedFileInput = {
          ...documentInput,
          fileIdentifier,
        }
        await runner.run(
          'deleteAttachedFile',
          deleteAttachedFileInput,
          () => deleteAttachedFile(context.client, deleteAttachedFileInput),
          summarizeOperationResult
        )
      } else {
        logWarn('deleteAttachedFile skipped', { reason: 'fileIdentifier not found in getAttachedFiles response' })
      }
    }

    if (context.config.statementManagementKey.length > 0) {
      const statementInput = {
        ...documentInput,
        statementItemCode: context.config.statementItemCode,
        statementManagementKey: context.config.statementManagementKey,
      }

      await runner.run(
        'attachInvoiceStatement',
        statementInput,
        () => attachInvoiceStatement(context.client, statementInput),
        summarizeOperationResult
      )

      await runner.run(
        'detachInvoiceStatement',
        statementInput,
        () => detachInvoiceStatement(context.client, statementInput),
        summarizeOperationResult
      )
    } else {
      logWarn('attachInvoiceStatement/detachInvoiceStatement skipped', {
        reason: 'POPBILL_STATEMENT_MGT_KEY is empty',
      })
    }

    if (context.config.assignItemKey) {
      const assignInput = {
        businessNumber: context.businessNumber,
        invoiceDocumentKeyType: context.invoiceDocumentKeyType,
        itemKey: context.config.assignItemKey,
        invoiceManagementKey: createManagementKey('NEW'),
      }
      await runner.run(
        'assignInvoiceManagementKey',
        assignInput,
        () => assignInvoiceManagementKey(context.client, assignInput),
        summarizeOperationResult
      )
    } else {
      logWarn('assignInvoiceManagementKey skipped', { reason: 'POPBILL_ASSIGN_ITEM_KEY is empty' })
    }
  },
}
