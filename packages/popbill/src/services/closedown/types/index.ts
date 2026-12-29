export interface BusinessStatusInput {
  businessNumber: string
  targetBusinessNumber: string
}
export interface BusinessStatusesInput {
  businessNumber: string
  targetBusinessNumbers: string[]
}
export interface ClosedownChargeInput {
  businessNumber: string
}

/** 날짜와 상태코드는 공급자가 반환한 표현을 보존한다. */
export interface BusinessStatus {
  businessNumber: string
  businessStateCode: string | null
  taxTypeCode: string | null
  businessStateChangedDate: string | null
  taxTypeChangedDate: string | null
  checkedDate: string
}

export interface ClosedownChargeInfo {
  unitCost: string
  chargeMethod: string
  rateSystem: string
}
export interface ClosedownUnitCost {
  unitCost: string
}
