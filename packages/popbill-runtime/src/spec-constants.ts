import * as Spec from '@connextable/popbill-spec/auth'
export { PopbillAcceptLanguages, PopbillHttpMethodOverrides } from '@connextable/popbill-spec/headers'

export const PopbillServiceIds = Spec.PopbillServiceIds

export const LinkhubServiceIds = Spec.LinkhubServiceIds

export type LinkhubServiceId = Spec.LinkhubServiceId

export const PopbillApiBaseUrls = Spec.PopbillApiBaseUrls

export const LinkhubApiBaseUrls = {
  PopbillTest: PopbillApiBaseUrls.Test,
  PopbillProduction: PopbillApiBaseUrls.Production,
  PopbillStaticTest: PopbillApiBaseUrls.StaticTest,
  PopbillStaticProduction: PopbillApiBaseUrls.StaticProduction,
  PopbillGaTest: PopbillApiBaseUrls.GaTest,
  PopbillGaProduction: PopbillApiBaseUrls.GaProduction,
  JusoLink: 'https://juso.linkhub.co.kr',
} as const

export const PopbillAuthBaseUrls = Spec.PopbillAuthBaseUrls

export const PopbillLinkhubApiVersion = Spec.PopbillLinkhubApiVersion

export const PopbillAuthScopes = Spec.PopbillAuthScopes

export const JusoLinkAuthScopes = Spec.JusoLinkAuthScopes
