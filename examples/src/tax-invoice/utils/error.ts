import { PopbillError } from '@connextable/popbill'

export function formatError(error: unknown): Record<string, unknown> {
  if (error instanceof PopbillError) {
    return {
      code: error.code,
      message: error.message,
      operation: error.operation,
      type: error.type,
      stage: error.stage,
      retriable: error.retriable,
      status: error.status,
    }
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 5),
    }
  }

  return { raw: error }
}
