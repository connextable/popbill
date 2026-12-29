import { isBlank, isValidDate8 } from '@connextable/popbill-utils'
import { invalid, type InputError } from './error'
export function validateCorpNum(corpNum: string): InputError | undefined {
  if (typeof corpNum !== 'string' || isBlank(corpNum)) {
    return invalid('팝빌회원 사업자번호가 입력되지 않았습니다.')
  }

  return undefined
}

export function validateSearchDate(value: string, missingMessage: string, invalidMessage: string): InputError | undefined {
  if (isBlank(value)) {
    return invalid(missingMessage)
  }

  if (!isValidDate8(value)) {
    return invalid(invalidMessage)
  }

  return undefined
}

export function validateMgtKey(key: unknown): InputError | undefined {
  return typeof key === 'string' && key.trim() ? undefined : invalid('문서번호가 입력되지 않았습니다.')
}

export function validateSubmitId(submitID: unknown): InputError | undefined {
  if (typeof submitID !== 'string' || isBlank(submitID)) {
    return invalid('제출아이디가 입력되지 않았습니다.')
  }

  if (!/^[A-Za-z0-9-]{1,36}$/.test(submitID)) {
    return invalid('제출아이디가 올바르지 않습니다.')
  }

  return undefined
}
