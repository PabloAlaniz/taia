import { afterEach, describe, expect, it, vi } from 'vitest'
import { completeOnboarding } from '@/lib/complete-onboarding'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('completeOnboarding', () => {
  it('records the onboarding as complete', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    await completeOnboarding()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/onboarding/complete',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it.each([
    ['the network fails', () => Promise.reject(new TypeError('Failed to fetch'))],
    [
      'the server answers 500',
      () => Promise.resolve(Response.json({ ok: false }, { status: 500 })),
    ],
  ])('does not reject when %s', async (_case, respond) => {
    vi.stubGlobal('fetch', vi.fn(respond))
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(completeOnboarding()).resolves.toBeUndefined()
    expect(log).toHaveBeenCalled()
  })
})
