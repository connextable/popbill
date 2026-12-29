import { invokeUserCallback } from '@/index'

describe('invokeUserCallback', () => {
  test('delivers the original value once and ignores an absent callback', () => {
    const value = { code: 1 }
    const callback = vi.fn<(arg: typeof value) => void>()
    expect(invokeUserCallback(undefined, value)).toBeUndefined()
    expect(invokeUserCallback(callback, value)).toBeUndefined()
    expect(callback).toHaveBeenCalledExactlyOnceWith(value)
    expect(callback.mock.contexts).toEqual([undefined])
  })

  test('isolates synchronous callback failures', () => {
    expect(() =>
      invokeUserCallback(() => {
        throw new Error('user hook failed')
      }, 'original value')
    ).not.toThrow()
  })

  test('observes rejected promises without waiting for the user hook', async () => {
    const failure = Promise.reject(new Error('user hook rejected'))
    expect(invokeUserCallback(() => failure, 'original value')).toBeUndefined()
    await new Promise<void>((resolve) => setImmediate(resolve))
  })

  test('assimilates rejecting thenables and throwing then accessors', async () => {
    const then = vi.fn<(resolve: unknown, reject: (error: Error) => void) => void>((_resolve, reject) => reject(new Error('user thenable rejected')))
    const getThen = vi
      .fn<() => typeof then>()
      .mockReturnValueOnce(then)
      .mockImplementationOnce(() => {
        throw new Error('then accessor failed')
      })
    const lazyResult = new Proxy(
      {},
      {
        has: (_, key) => key === 'then',
        get: (_, key) => (key === 'then' ? getThen() : undefined),
      }
    )
    invokeUserCallback(() => lazyResult, undefined)
    invokeUserCallback(() => lazyResult, undefined)
    await new Promise<void>((resolve) => setImmediate(resolve))
    expect(then).toHaveBeenCalledOnce()
    expect(getThen).toHaveBeenCalledTimes(2)
  })
})
