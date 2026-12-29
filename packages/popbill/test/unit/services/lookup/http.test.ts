import * as closedown from '@/services/closedown'
import * as accounts from '@/services/account-check'
import * as biz from '@/services/biz-info-check'
import { mockClient } from '../client'
const businessNumber = '1234567890'
const targetBusinessNumber = '8888888888'
const status = { corpNum: targetBusinessNumber, taxType: '10', typeDate: null, state: '01', stateDate: null, checkDate: '2026-11-03' }
const statusResult = {
  businessNumber: targetBusinessNumber,
  taxTypeCode: '10',
  taxTypeChangedDate: null,
  businessStateCode: '01',
  businessStateChangedDate: null,
  checkedDate: '2026-11-03',
}
const company = {
  corpNum: targetBusinessNumber,
  companyRegNum: '1101110123456',
  checkDT: '20261103100000',
  corpName: '테스트기업',
  ceoname: '홍길동',
  corpCode: 1,
  corpScaleCode: 2,
  personCorpCode: 3,
  headOfficeCode: 4,
  establishCode: 5,
  workPlaceCode: 6,
  addrCode: 7,
  industryCode: '12345',
  establishDate: '20000101',
  zipCode: '01234',
  addr: '서울',
  addrDetail: '1층',
  enAddr: 'Seoul',
  bizClass: '서비스',
  bizType: '정보통신',
  result: 200,
  resultMessage: '조회결과 없음',
  closeDownState: 0,
  closeDownStateDate: null,
  closeDownTaxType: null,
  closeDownTaxTypeDate: null,
}
const companyResult = {
  businessNumber: targetBusinessNumber,
  corporateRegistrationNumber: '1101110123456',
  checkedAt: '20261103100000',
  companyName: '테스트기업',
  chiefExecutiveOfficerName: '홍길동',
  corporateTypeCode: 1,
  companyScaleCode: 2,
  personOrCorporationCode: 3,
  headOfficeCode: 4,
  establishmentTypeCode: 5,
  workplaceTypeCode: 6,
  addressTypeCode: 7,
  industryCode: '12345',
  establishedDate: '20000101',
  postalCode: '01234',
  address: '서울',
  addressDetail: '1층',
  englishAddress: 'Seoul',
  businessClass: '서비스',
  businessType: '정보통신',
  resultCode: 200,
  resultMessage: '조회결과 없음',
  businessStateCode: 0,
  businessStateChangedDate: null,
  taxTypeCode: null,
  taxTypeChangedDate: null,
}
const account = { result: 200, resultMessage: '조회 실패', accountName: '', bankCode: '0004', accountNumber: '123-456', checkDT: '20261103100000' }
const accountResult = {
  resultCode: 200,
  resultMessage: '조회 실패',
  accountHolderName: '',
  bankCode: '0004',
  accountNumber: '123-456',
  checkedAt: '20261103100000',
}
test('closedown maps nullable dates and keeps leading-zero state codes', async () => {
  const { client } = mockClient([status, [status]])
  await expect(closedown.checkBusinessStatus(client, { businessNumber, targetBusinessNumber })).resolves.toEqual(statusResult)
  const targetBusinessNumbers = Object.freeze([targetBusinessNumber])
  await expect(closedown.checkBusinessStatuses(client, { businessNumber, targetBusinessNumbers: [...targetBusinessNumbers] })).resolves.toEqual([
    statusResult,
  ])
})

test('company info maps every documented field and preserves business lookup failures as results', async () => {
  const { client } = mockClient([company])
  await expect(biz.getCompanyInfo(client, { businessNumber, targetBusinessNumber })).resolves.toEqual(companyResult)
})

test('account lookup uses four-digit bank code and preserves non-success business results', async () => {
  const { client } = mockClient([account, { ...account, identityNumType: 'P', identityNum: '900101' }])
  await expect(accounts.checkAccountHolderName(client, { businessNumber, bankCode: '0004', accountNumber: '123-456' })).resolves.toEqual(
    accountResult
  )
  await expect(
    accounts.verifyAccountHolderIdentity(client, {
      businessNumber,
      bankCode: '0004',
      accountNumber: '123-456',
      identityNumberType: 'P',
      identityNumber: '900101',
    })
  ).resolves.toEqual({ ...accountResult, identityNumberType: 'P', identityNumber: '900101' })
})
