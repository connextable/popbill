export interface CompanyInfoInput {
  businessNumber: string
  targetBusinessNumber: string
}
export interface BizInfoCheckChargeInput {
  businessNumber: string
}

export interface CompanyInfo {
  businessNumber: string
  corporateRegistrationNumber: string
  companyName: string
  chiefExecutiveOfficerName: string
  corporateTypeCode: number
  companyScaleCode: number
  personOrCorporationCode: number
  headOfficeCode: number
  establishmentTypeCode: number
  workplaceTypeCode: number
  addressTypeCode: number
  industryCode: string
  postalCode: string
  address: string
  addressDetail: string
  englishAddress: string
  businessType: string
  businessClass: string
  resultCode: number
  resultMessage: string
  businessStateCode: number
  taxTypeCode: number | null
  establishedDate: string
  businessStateChangedDate: string | null
  taxTypeChangedDate: string | null
  checkedAt: string
}

export interface BizInfoCheckChargeInfo {
  unitCost: string
  chargeMethod: string
  rateSystem: string
}
export interface BizInfoCheckUnitCost {
  unitCost: string
}
