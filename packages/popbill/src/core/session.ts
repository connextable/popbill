import {
  createLinkhubAuthClient,
  createTokenProvider,
  PopbillApiBaseUrls,
  PopbillServiceIds,
  type CachedTokenProvider,
  type LinkhubAuthScope,
} from '@connextable/popbill-runtime/auth'
import { createPopbillRequestClient, type PopbillRequestClient } from '@connextable/popbill-runtime/client'
import type { ClientConfig, ClientState } from './client'

export type Scopes = readonly LinkhubAuthScope[]
interface Resources {
  provider: CachedTokenProvider
  transport?: PopbillRequestClient
}
type Pending = Set<() => void>

function apiBaseUrl(config: ClientConfig) {
  const urls = PopbillApiBaseUrls
  if (config.useGaIp) return config.isTest ? urls.GaTest : urls.GaProduction
  if (config.useStaticIp) return config.isTest ? urls.StaticTest : urls.StaticProduction
  return config.isTest ? urls.Test : urls.Production
}

export function getSession(state: ClientState) {
  return (state.session ??= new Session(state.config))
}

/** Cache by purpose and authority, never by a union of the enabled services. */
export class Session {
  readonly #config: ClientConfig
  readonly #resources = new Map<string, Resources>()
  readonly #pending = new Map<string, Pending>()
  #auth?: ReturnType<typeof createLinkhubAuthClient>
  #anonymous?: PopbillRequestClient
  constructor(config: ClientConfig) {
    this.#config = config
  }
  get auth() {
    return (this.#auth ??= createLinkhubAuthClient(this.#config))
  }

  #resource(purpose: 'api' | 'point', scopes: Scopes): Resources {
    const config = this.#config
    const serviceId = config.isTest ? PopbillServiceIds.Test : PopbillServiceIds.Production
    const ordered = [...new Set(scopes)]
    const key = [serviceId, purpose, ...[...ordered].sort()].join(':')
    let entry = this.#resources.get(key)
    if (!entry) {
      const provider = createTokenProvider({
        serviceId,
        authClient: this.auth,
        scopes: ordered,
        forwardedIp: config.ipRestrictOnOff ? undefined : '*',
      })
      entry = { provider }
      this.#resources.set(key, entry)
    }
    return entry
  }
  api(scopes: Scopes) {
    const resource = this.#resource('api', scopes)
    return (resource.transport ??= createPopbillRequestClient({
      ...this.#config,
      apiBaseUrl: apiBaseUrl(this.#config),
      tokenProvider: resource.provider,
    }))
  }
  get anonymous() {
    return (this.#anonymous ??= createPopbillRequestClient({
      ...this.#config,
      apiBaseUrl: apiBaseUrl(this.#config),
      tokenProvider: {
        getToken() {
          throw new Error('Unexpected authenticated request')
        },
      },
    }))
  }
  get points() {
    return this.#resource('point', ['member']).provider
  }

  /** Stop obsolete waiters, including tokens already resolved but not yet dispatched. */
  invalidate(corpNum: string) {
    for (const value of this.#resources.values()) value.provider.invalidate(corpNum)
    const pending = this.#pending.get(corpNum)
    this.#pending.delete(corpNum)
    if (pending) for (const stop of pending) stop()
  }
  async guarded<T>(
    corpNum: string,
    signal: AbortSignal | undefined,
    request: (options: { signal: AbortSignal; beforeSend: () => void }) => Promise<T>
  ): Promise<T> {
    const pending = this.#pending.get(corpNum) ?? new Set<() => void>()
    this.#pending.set(corpNum, pending)
    const controller = new AbortController()
    let invalidated = false
    const stop = () => {
      invalidated = true
      controller.abort()
    }
    pending.add(stop)
    const cancel = () => controller.abort(signal?.reason)
    if (signal?.aborted) cancel()
    else signal?.addEventListener('abort', cancel, { once: true })
    const release = () => {
      pending.delete(stop)
      if (!pending.size && this.#pending.get(corpNum) === pending) this.#pending.delete(corpNum)
    }
    const beforeSend = () => {
      release()
      if (invalidated) throw new Error('Member authorization invalidated')
    }
    try {
      return await request({ signal: controller.signal, beforeSend })
    } catch (cause) {
      if (invalidated)
        throw Object.assign(new Error('Member authorization invalidated'), {
          requestStage: 'issue_token',
          cause: new Error('Member authorization invalidated'),
        })
      throw cause
    } finally {
      release()
      signal?.removeEventListener('abort', cancel)
    }
  }
}
