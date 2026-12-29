import type * as Spec from '@connextable/popbill-spec/statement'
export type StatementItemCode = Spec.StatementItemCode | `${Spec.StatementItemCode}`
export interface StatementBinaryFile {
  fileName: string
  fileData: Buffer
}
