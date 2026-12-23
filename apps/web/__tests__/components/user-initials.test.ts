import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/store', () => ({ useStore: vi.fn() }))

import { initials } from '@/components/molecules/user-switcher'

describe('initials', () => {
  it.each([
    ['Lucía Pérez', 'LP'],
    ['Ana', 'AN'],
    ['X', 'X'],
    ['  Ana   María López ', 'AM'],
    ['   ', '?'],
    ['', '?'],
    [undefined, '?'],
  ])('%j gives %s', (name, expected) => {
    expect(initials(name)).toBe(expected)
  })
})
