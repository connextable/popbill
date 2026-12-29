import { isValidTimeoutMilliseconds, MAX_TIMEOUT_MILLISECONDS, normalizeOptionalString, normalizeRequiredString } from '@connextable/popbill-utils'
import type { PopbillError } from './error'
import type { Session } from './session'

export interface PopbillClientConfig {
  /** 인증·시간·업무 요청 전체에 사용할 Fetch 호환 전송 함수입니다. */
  fetch?: typeof globalThis.fetch
  linkId: string
  secretKey: string
  userId: string

  /**
   * 팝빌 테스트 연동 여부입니다.
   *
   * @default false
   */
  isTest?: boolean

  /**
   * 스태틱 IP 사용 여부입니다.
   *
   * @default false
   */
  useStaticIp?: boolean

  /**
   * GA IP 사용 여부입니다.
   *
   * @default false
   */
  useGaIp?: boolean

  /**
   * 로컬 시간 사용 여부입니다.
   *
   * @default true
   */
  useLocalTime?: boolean

  /**
   * IP 제한 사용 여부입니다.
   *
   * @default true
   */
  ipRestrictOnOff?: boolean

  /**
   * 요청 `Accept-Encoding` 헤더 값입니다.
   *
   * @default 'gzip'
   */
  acceptEncoding?: string | null

  /**
   * 요청 `Accept-Language` 헤더 값입니다.
   *
   * 생략하면 해당 헤더를 보내지 않습니다.
   */
  acceptLanguage?: string

  /**
   * 요청 타임아웃(ms)입니다. 1 이상 2147483647 이하의 정수를 사용합니다.
   *
   * @default 180_000 (3분)
   */
  requestTimeoutMs?: number

  /**
   * SDK 에러 콜백입니다.
   */
  onError?: (error: PopbillError) => void
}

export interface PopbillCallOptions {
  signal?: AbortSignal
}

declare const clientBrand: unique symbol
/** An opaque handle. Its state never appears in logs or object spreads. */
export interface PopbillClient {
  readonly [clientBrand]: true
}

function normalize(config: PopbillClientConfig) {
  if (config.fetch !== undefined && typeof config.fetch !== 'function') throw new TypeError('fetch must be a function.')
  const linkId = normalizeRequiredString(config.linkId, 'linkId는 필수입니다.')
  const secretKey = normalizeRequiredString(config.secretKey, 'secretKey는 필수입니다.')
  const userId = normalizeRequiredString(config.userId, 'userId는 필수입니다.')
  const timeoutMs = config.requestTimeoutMs ?? 180000
  if (!isValidTimeoutMilliseconds(timeoutMs)) throw new RangeError(`requestTimeoutMs는 1 이상 ${MAX_TIMEOUT_MILLISECONDS} 이하의 정수여야 합니다.`)
  return {
    linkId,
    secretKey,
    userId,
    timeoutMs,
    fetch: config.fetch,
    onError: config.onError,
    isTest: config.isTest ?? false,
    useStaticIp: config.useStaticIp ?? false,
    useGaIp: config.useGaIp ?? false,
    useLocalTime: config.useLocalTime ?? true,
    ipRestrictOnOff: config.ipRestrictOnOff ?? true,
    acceptEncoding: config.acceptEncoding === undefined ? 'gzip' : config.acceptEncoding,
    acceptLanguage: normalizeOptionalString(config.acceptLanguage),
  }
}
export type ClientConfig = ReturnType<typeof normalize>
export interface ClientState {
  readonly config: ClientConfig
  session?: Session
}
const states = new WeakMap<PopbillClient, ClientState>()

export function createPopbillClient(config: PopbillClientConfig): PopbillClient {
  const client = Object.freeze({}) as PopbillClient
  states.set(client, { config: normalize(config) })
  return client
}
export function getState(client: PopbillClient): ClientState {
  const state = states.get(client)
  if (!state) throw new TypeError('Use a client returned by createPopbillClient from this SDK instance.')
  return state
}
