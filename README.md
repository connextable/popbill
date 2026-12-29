# Popbill SDK 3.0

Node.js 서버에서 팝빌 전자문서, 메시징, 사업자 조회와 금융 API를 사용하는 TypeScript SDK입니다. 13개 서비스의 298개 업무 함수를 각각 가져올 수 있습니다. [2.x에서 3.0으로 이전하기](./docs/migration/3.0.md)

## 빠른 시작

Node.js 20 이상과 ESM 환경이 필요합니다. npm에서 3.x를 설치하려면 다음 명령을 실행합니다.

```sh
npm install @connextable/popbill@3
```

테스트 회원의 기업정보를 조회합니다. 서버 환경변수에 연동 아이디(`POPBILL_LINK_ID`), Base64 비밀키(`POPBILL_SECRET_KEY`), 회원 아이디(`POPBILL_USER_ID`), 사업자등록번호(`POPBILL_CORP_NUM`)를 설정합니다. 비밀키는 서버에서만 사용합니다.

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

성공하면 테스트 회원의 상호가 출력됩니다. `isTest`의 기본값은 `false`이므로 테스트 서버를 사용할 때는 `true`로 지정합니다.

## 필요한 함수만 불러오기

| 용도                      | 가져올 경로                                    | 예시                                                             |
| ------------------------- | ---------------------------------------------- | ---------------------------------------------------------------- |
| 클라이언트와 공통 오류    | `@connextable/popbill`                         | `createPopbillClient`, `PopbillError`                            |
| 함수 하나                 | `@connextable/popbill/common/get-company-info` | `getCompanyInfo`                                                 |
| 서비스의 여러 함수와 타입 | `@connextable/popbill/common`                  | `getCompanyInfo`, `getMemberPointBalance`, `CommonBusinessInput` |
| 오류 코드 설명            | `@connextable/popbill/error-codes`             | `getErrorDefinition`                                             |
| 독립 웹훅 수신            | `@connextable/popbill/webhook`                 | `createPopbillWebhookReceiver`                                   |

모든 업무 함수는 `함수(client, 입력, 호출옵션?)` 형태로 호출합니다. 같은 설정을 쓰는 함수에는 클라이언트 하나를 재사용합니다. Node.js에서 서비스 경로를 가져오면 해당 서비스의 함수들이 함께 로드됩니다. 한 함수만 필요하면 빠른 시작처럼 함수 경로를 사용합니다. npm 설치에는 모든 서비스 파일이 포함됩니다.

## 지원 서비스

| 분야               | 가이드                                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| 회원과 포인트      | [회원, 기업정보, 담당자, 결제와 환불](./docs/services/common.md)                                                                    |
| 전자문서           | [세금계산서](./docs/services/tax-invoice.md), [현금영수증](./docs/services/cashbill.md), [전자명세서](./docs/services/statement.md) |
| 홈택스 수집        | [세금계산서](./docs/services/home-tax-tax-invoice.md), [현금영수증](./docs/services/home-tax-cashbill.md)                           |
| 사업자와 금융 조회 | [휴폐업, 기업정보, 예금주](./examples/src/lookup/README.md), [계좌 거래내역](./docs/services/easy-fin-bank.md)                      |
| 메시징             | [카카오톡](./docs/services/kakao.md), [문자](./docs/services/message.md), [팩스](./docs/services/fax.md)                            |

[서비스별 함수 경로](./packages/popbill/README.md#서비스), [호출 취소와 제한 시간](./packages/popbill/README.md#전송-함수와-호출-취소), [오류 처리](./packages/popbill/README.md#응답과-오류-처리), [웹훅 수신](./docs/webhook.md)을 참고하세요.

## 패키지

| 패키지                                                               | 용도                                       |
| -------------------------------------------------------------------- | ------------------------------------------ |
| [@connextable/popbill](./packages/popbill/README.md)                 | 함수 단위로 사용하는 팝빌 SDK              |
| [@connextable/popbill-compat](./packages/popbill-compat/README.md)   | 기존 콜백, Promise, 팩터리와 CommonJS 연동 |
| [@connextable/popbill-juso](./packages/popbill-juso/README.md)       | JusoLink 주소 검색                         |
| [@connextable/popbill-spec](./packages/popbill-spec/README.md)       | 원본 API 요청과 응답 타입                  |
| [@connextable/popbill-runtime](./packages/popbill-runtime/README.md) | 인증, 토큰 관리와 HTTP 전송                |
| [@connextable/popbill-utils](./packages/popbill-utils/README.md)     | 공통 유틸리티                              |

## 개발

저장소에서 3.0 코드를 검증할 때는 루트에서 실행합니다. 실서버 연동 테스트는 기본적으로 비활성화되어 있습니다.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm docs:generate
```

- [개발 환경과 검증 명령](./docs/development.md)
- [서비스별 예제 실행](./examples/README.md)
- [문서 안내와 생성 레퍼런스](./docs/README.md)
- [구현 범위와 계약 차이](./docs/migration/service-coverage.md)
- [릴리스와 복구](./docs/release.md)

## 라이선스

[MIT](./LICENSE.md)
