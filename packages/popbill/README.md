# @connextable/popbill

팝빌 API를 Node.js 서버에서 호출하는 TypeScript SDK입니다. **3.0**에서는 클라이언트를 한 번 만들고 필요한 업무 함수를 직접 가져옵니다. Node.js 20 이상과 ESM을 지원합니다.

[빠른 시작](#빠른-시작) | [서비스](#서비스) | [설정](#클라이언트-설정) | [취소와 오류 처리](#전송-함수와-호출-취소) | [웹훅](#웹훅-수신) | [2.x에서 이전](#2x에서-이전)

## 설치

```sh
npm install @connextable/popbill@3
```

## 빠른 시작

테스트 회원으로 등록한 사업자의 기업정보를 조회합니다. 다음 환경변수를 서버에 설정합니다. 비밀키를 브라우저 코드나 저장소에 넣지 마세요.

| 환경변수             | 값                                  |
| -------------------- | ----------------------------------- |
| `POPBILL_LINK_ID`    | 연동 아이디                         |
| `POPBILL_SECRET_KEY` | Base64로 인코딩된 연동 비밀키       |
| `POPBILL_USER_ID`    | 테스트 회원 아이디                  |
| `POPBILL_CORP_NUM`   | 회원의 사업자등록번호 10자리 문자열 |

```ts
import { createPopbillClient } from '@connextable/popbill'
import { getCompanyInfo } from '@connextable/popbill/common/get-company-info'

const client = createPopbillClient({
  linkId: process.env.POPBILL_LINK_ID!,
  secretKey: process.env.POPBILL_SECRET_KEY!,
  userId: process.env.POPBILL_USER_ID!,
  isTest: true,
})

const businessNumber = process.env.POPBILL_CORP_NUM!
const company = await getCompanyInfo(client, { businessNumber })
console.log(company.companyName)
```

성공하면 `company.companyName`에 담긴 상호가 출력됩니다. `isTest`를 생략하면 운영 서버를 사용합니다.

## 서비스

업무 함수는 `함수(client, 입력, 호출옵션?)` 형태로 호출하고 `Promise`를 반환합니다.

- **함수 한 개**를 사용하면 빠른 시작처럼 `@connextable/popbill/common/get-company-info`에서 가져옵니다.
- **여러 함수**를 함께 쓰면 `@connextable/popbill/common`에서 이름으로 가져옵니다. Node.js에서는 해당 서비스 전체가 로드될 수 있습니다.
- 입력과 응답 타입은 `import type`으로, 값 상수는 해당 서비스 경로에서 가져옵니다. 타입만 가져오면 런타임에 서비스 코드가 로드되지 않습니다.

아래 경로 앞에 `@connextable/popbill/`을 붙입니다. 패키지를 설치하면 13개 서비스의 파일이 모두 포함됩니다.

| 서비스            | 함수 경로 예시                             | 함수 이름                 |
| ----------------- | ------------------------------------------ | ------------------------- |
| 회원과 포인트     | `common/get-company-info`                  | `getCompanyInfo`          |
| 세금계산서        | `tax-invoice/get-invoice-info`             | `getInvoiceInfo`          |
| 현금영수증        | `cashbill/get-cashbill-info`               | `getCashbillInfo`         |
| 전자명세서        | `statement/get-statement-info`             | `getStatementInfo`        |
| 홈택스 세금계산서 | `home-tax-tax-invoice/search-tax-invoices` | `searchTaxInvoices`       |
| 홈택스 현금영수증 | `home-tax-cashbill/search-cashbills`       | `searchCashbills`         |
| 휴폐업            | `closedown/check-business-status`          | `checkBusinessStatus`     |
| 기업정보          | `biz-info-check/get-company-info`          | `getCompanyInfo`          |
| 계좌 거래내역     | `easy-fin-bank/search-transactions`        | `searchTransactions`      |
| 예금주            | `account-check/check-account-holder-name`  | `checkAccountHolderName`  |
| 카카오톡          | `kakao/get-notification-template`          | `getNotificationTemplate` |
| 문자              | `message/send-short-message`               | `sendShortMessage`        |
| 팩스              | `fax/get-fax-results-by-receipt`           | `getFaxResultsByReceipt`  |

`common/get-company-info`는 회원이 등록한 정보를, `biz-info-check/get-company-info`는 조회 대상 사업자의 기업정보를 반환합니다. 두 함수를 함께 쓸 때는 `import { getCompanyInfo as lookupCompany }`처럼 이름을 구분하세요.

홈택스와 계좌 거래내역은 수집 요청 후 작업 ID를 저장합니다. 수집 상태와 결과 코드를 확인한 뒤 내역을 조회하세요. SDK가 자동으로 상태를 조회하지 않습니다.

## 클라이언트 설정

`createPopbillClient`는 `PopbillClientConfig`를 받습니다. `linkId`, `secretKey`, `userId`가 필수입니다. 같은 연동 설정에서는 클라이언트를 재사용하세요. 같은 사업자와 같은 권한 범위의 호출은 인증 토큰과 발급 대기를 공유합니다. 포인트 조회용 인증은 별도로 관리합니다.

| 옵션               | 기본값       | 적용 범위                                                |
| ------------------ | ------------ | -------------------------------------------------------- |
| `isTest`           | `false`      | `true`이면 테스트 서버 사용                              |
| `requestTimeoutMs` | `180000`     | HTTP 요청 한 건의 제한 시간(밀리초). 응답 본문 읽기 포함 |
| `fetch`            | 전역 `fetch` | 시간 조회, 인증, 업무 요청과 파일 전송에 사용할 함수     |
| `onError`          | 없음         | 호출마다 최종 오류를 한 번 전달받는 콜백                 |
| `useLocalTime`     | `true`       | 인증 시 로컬 UTC 시간 사용                               |
| `useStaticIp`      | `false`      | 고정 IP 사용                                             |
| `useGaIp`          | `false`      | GA IP 사용                                               |
| `ipRestrictOnOff`  | `true`       | IP 제한 사용                                             |
| `acceptEncoding`   | `'gzip'`     | `Accept-Encoding` 헤더. `null`이면 생략                  |
| `acceptLanguage`   | 생략         | `Accept-Language` 헤더에 사용할 언어 우선순위            |

`useLocalTime: false`이면 인증 전에 서버 시간을 조회합니다. 조회 실패나 시간 초과 시 로컬 UTC 시간을 사용합니다. 호출자가 취소한 경우에는 즉시 중단합니다.

## 전송 함수와 호출 취소

빠른 시작에서 만든 `client`와 `businessNumber`를 사용해 회원 포인트 잔액을 조회합니다. 세 번째 인수인 `PopbillCallOptions`에 `signal`을 전달하면 인증 대기부터 응답 본문 읽기까지 호출 전체에 기한을 지정할 수 있습니다.

```ts
import { PopbillError } from '@connextable/popbill'
import { getMemberPointBalance, type CommonBusinessInput } from '@connextable/popbill/common'

const input: CommonBusinessInput = { businessNumber }

try {
  const balance = await getMemberPointBalance(client, input, { signal: AbortSignal.timeout(5000) })
  console.log(balance.remainingPoints)
} catch (error) {
  if (!(error instanceof PopbillError)) throw error
  console.error(error.operation, error.stage, error.code)
  if (error.type === 'api_response') {
    const { getErrorDefinition } = await import('@connextable/popbill/error-codes')
    console.error(getErrorDefinition(error.code)?.message ?? error.message)
  }
}
```

이미 취소된 호출은 파일이나 네트워크에 접근하지 않습니다. 여러 호출이 인증을 기다릴 때 한 건을 취소해도 나머지 호출은 계속됩니다. 주입한 `fetch`가 취소 신호를 무시하면 SDK가 기다리기를 중단한 뒤에도 실제 전송은 이어질 수 있습니다.

**HTTP 요청을 중단해도 이미 접수된 발행이나 발송이 취소되지는 않습니다.** 재전송하기 전에 문서 관리번호나 요청번호로 처리 결과를 확인하세요.

## 응답과 오류 처리

서버가 새로 추가한 상태 코드, `null`과 누락된 필드는 구분해서 처리하세요. 미확정 값을 허용하는 플래그는 `=== true`와 `=== false`로 비교합니다.

실패한 업무 함수는 `PopbillError`로 거절됩니다. `onError`를 등록해도 호출부에서 오류를 처리해야 합니다. 오류 사전은 `/error-codes`를 가져올 때 로드되며, `getErrorDefinition`은 등록되지 않은 코드에 `undefined`를 반환합니다.

| 필드                        | 의미                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------- |
| `operation`                 | 실패한 서비스와 함수 이름                                                                 |
| `type`                      | `input_validation`, `api_response`, `http`, `network`, `timeout`, `unknown`               |
| `stage`                     | 입력 검증 `validate_input`, 인증 `issue_token`, 업무 요청 `request_api`, 미확정 `unknown` |
| `code`, `message`, `status` | 오류 코드와 메시지, 응답이 있는 경우 HTTP 상태                                            |
| `abort?.source`             | 호출자 취소와 호출 기한은 `signal`, HTTP 제한 시간 초과는 `request_timeout`               |
| `retriable`                 | 재시도 가능성. SDK가 자동으로 재시도하지 않음                                             |

취소, 시간 초과와 본문 수신 실패의 `retriable`은 `false`입니다. `raw`, `cause`, `abort?.reason`에는 민감한 값이 포함될 수 있으므로 로그에는 필요한 필드만 남기세요.

## 웹훅 수신

웹훅은 발신용 클라이언트 없이 `@connextable/popbill/webhook`에서 사용할 수 있습니다. 아래 예제는 팝빌에 등록한 API 키를 `POPBILL_WEBHOOK_API_KEY`에 설정하고, 이벤트 저장이 끝난 뒤 성공 응답을 반환합니다.

```ts
import { createPopbillWebhookReceiver, type PopbillWebhookMessage } from '@connextable/popbill/webhook'

const receiver = createPopbillWebhookReceiver({
  authentication: { type: 'apiKey', apiKey: process.env.POPBILL_WEBHOOK_API_KEY! },
})

export async function handleWebhook(request: Request, save: (message: PopbillWebhookMessage) => Promise<void>) {
  const message = receiver.parse({ headers: request.headers, body: await request.text() })
  await save(message)
  const response = receiver.createSuccessResponse()
  return new Response(response.body, response)
}
```

저장할 때는 `message.messageId`로 중복 수신을 확인하세요. 인증이나 파싱에 실패하면 `PopbillWebhookError`가 발생합니다.

## 2.x에서 이전

- `client.services.common.getCompanyInfo(input)`을 `getCompanyInfo(client, input)`으로 바꿉니다.
- `PopbillClient`와 `PopbillCallOptions`는 패키지 루트에서, 업무별 타입과 값 상수는 서비스 경로에서 가져옵니다.
- 오류는 `PopbillError`로 처리하고 코드 설명이 필요할 때만 `getErrorDefinition`을 호출합니다.
- 세금계산서 인증서 만료 시각 `expirationDateTime`은 팝빌이 반환한 14자리 문자열입니다.
- 콜백, 팩터리와 CommonJS 기반 연동은 별도 패키지 `@connextable/popbill-compat`에서 지원합니다.

[서비스 가이드](https://github.com/connextable/popbill/blob/main/docs/README.md) | [웹훅 설정](https://github.com/connextable/popbill/blob/main/docs/webhook.md) | [실행 예제](https://github.com/connextable/popbill/blob/main/examples/README.md)
