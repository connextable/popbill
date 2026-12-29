import {
  attachFileFromPath,
  attachFileFromBinary,
  deleteAttachedFile,
  getAttachedFiles,
  attachInvoiceStatement,
  detachInvoiceStatement,
  assignInvoiceManagementKey,
} from '@connextable/popbill/tax-invoice'
import { createManagementKey, createTempAttachmentFile } from '../taxinvoice-fixtures.ts'
import type { MethodDefinition } from './types.ts'
import { createDocumentRequest, prepareAttachedFileIdentifier, prepareDraftInvoiceKey } from './helpers.ts'
import { logWarn } from '../utils/log.ts'
import { summarizeArrayLength, summarizeOperationResult } from '../utils/summarizers.ts'

export const ATTACHMENT_METHODS = {
  attachFileFromPath: {
    description: '파일경로 기반 첨부',
    async run(context, runner) {
      const managementKey = await prepareDraftInvoiceKey(context, runner, 'AFP')
      if (!managementKey) {
        return
      }

      const input = {
        ...createDocumentRequest(context, managementKey),
        displayName: 'examples-path-file.txt',
        filePath: await createTempAttachmentFile(managementKey),
      }
      await runner.run('attachFileFromPath', input, () => attachFileFromPath(context.client, input), summarizeOperationResult)
    },
  },

  attachFileFromBinary: {
    description: '바이너리 기반 첨부',
    async run(context, runner) {
      const managementKey = await prepareDraftInvoiceKey(context, runner, 'AFB')
      if (!managementKey) {
        return
      }

      const input = {
        ...createDocumentRequest(context, managementKey),
        fileName: 'examples-binary-file.txt',
        fileData: Buffer.from(`examples binary attachment ${managementKey}`, 'utf8'),
      }
      await runner.run(
        'attachFileFromBinary',
        {
          ...input,
          fileData: `<Buffer ${input.fileData.length} bytes>`,
        },
        () => attachFileFromBinary(context.client, input),
        summarizeOperationResult
      )
    },
  },

  deleteAttachedFile: {
    description: '첨부파일 삭제',
    async run(context, runner) {
      const managementKey = await prepareDraftInvoiceKey(context, runner, 'DAF')
      if (!managementKey) {
        return
      }

      const fileIdentifier = await prepareAttachedFileIdentifier(context, runner, managementKey)
      if (!fileIdentifier) {
        return
      }

      const input = {
        ...createDocumentRequest(context, managementKey),
        fileIdentifier,
      }
      await runner.run('deleteAttachedFile', input, () => deleteAttachedFile(context.client, input), summarizeOperationResult)
    },
  },

  getAttachedFiles: {
    description: '첨부파일 목록 조회',
    async run(context, runner) {
      const managementKey = await prepareDraftInvoiceKey(context, runner, 'GAF')
      if (!managementKey) {
        return
      }

      const setupInput = {
        ...createDocumentRequest(context, managementKey),
        displayName: 'examples-setup-attach.txt',
        filePath: await createTempAttachmentFile(managementKey),
      }
      const setupResult = await runner.run(
        'setup.attachFileFromPath',
        setupInput,
        () => attachFileFromPath(context.client, setupInput),
        summarizeOperationResult
      )
      if (!setupResult.ok) {
        return
      }

      const input = createDocumentRequest(context, managementKey)
      await runner.run('getAttachedFiles', input, () => getAttachedFiles(context.client, input), summarizeArrayLength)
    },
  },

  attachInvoiceStatement: {
    description: '전자명세서 첨부',
    async run(context, runner) {
      if (!context.config.statementManagementKey) {
        logWarn('attachInvoiceStatement skipped', { reason: 'POPBILL_STATEMENT_MGT_KEY is empty' })
        return
      }

      const managementKey = await prepareDraftInvoiceKey(context, runner, 'AST')
      if (!managementKey) {
        return
      }

      const input = {
        ...createDocumentRequest(context, managementKey),
        statementItemCode: context.config.statementItemCode,
        statementManagementKey: context.config.statementManagementKey,
      }
      await runner.run('attachInvoiceStatement', input, () => attachInvoiceStatement(context.client, input), summarizeOperationResult)
    },
  },

  detachInvoiceStatement: {
    description: '전자명세서 첨부해제',
    async run(context, runner) {
      if (!context.config.statementManagementKey) {
        logWarn('detachInvoiceStatement skipped', { reason: 'POPBILL_STATEMENT_MGT_KEY is empty' })
        return
      }

      const managementKey = await prepareDraftInvoiceKey(context, runner, 'DST')
      if (!managementKey) {
        return
      }

      const setupInput = {
        ...createDocumentRequest(context, managementKey),
        statementItemCode: context.config.statementItemCode,
        statementManagementKey: context.config.statementManagementKey,
      }
      const setupResult = await runner.run(
        'setup.attachInvoiceStatement',
        setupInput,
        () => attachInvoiceStatement(context.client, setupInput),
        summarizeOperationResult
      )
      if (!setupResult.ok) {
        return
      }

      await runner.run('detachInvoiceStatement', setupInput, () => detachInvoiceStatement(context.client, setupInput), summarizeOperationResult)
    },
  },

  assignInvoiceManagementKey: {
    description: '문서번호 할당',
    async run(context, runner) {
      const itemKey = context.config.assignItemKey
      if (!itemKey) {
        logWarn('assignInvoiceManagementKey skipped', { reason: 'POPBILL_ASSIGN_ITEM_KEY is empty' })
        return
      }

      const input = {
        businessNumber: context.businessNumber,
        invoiceDocumentKeyType: context.invoiceDocumentKeyType,
        itemKey,
        invoiceManagementKey: createManagementKey('NEW'),
      }
      await runner.run('assignInvoiceManagementKey', input, () => assignInvoiceManagementKey(context.client, input), summarizeOperationResult)
    },
  },
} as const satisfies Record<string, MethodDefinition>
