import { isBlank, isValidDate8 } from '@connextable/popbill-utils'
import { invalid, type InputError } from './error'
export function validateCorpNum(corpNum: string): InputError | undefined {
  if (isBlank(corpNum)) {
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
