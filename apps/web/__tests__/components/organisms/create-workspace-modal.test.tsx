// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'

const listPresets = vi.hoisted(() => vi.fn())
vi.mock('@/lib/api', () => ({
  api: {
    workspaces: { presets: { list: listPresets } },
    agents: { list: vi.fn().mockResolvedValue({ agents: [] }) },
  },
}))

import { CreateWorkspaceModal } from '@/components/organisms/create-workspace-modal'

afterEach(cleanup)

describe('CreateWorkspaceModal', () => {
  it('stays usable when the presets cannot be loaded', async () => {
    const unhandled = vi.fn()
    process.on('unhandledRejection', unhandled)
    listPresets.mockRejectedValue(new Error('network'))

    try {
      const { container } = render(
        <NextIntlClientProvider locale="es" onError={() => {}}>
          <CreateWorkspaceModal open onClose={() => {}} />
        </NextIntlClientProvider>,
      )
      // Unhandled rejections are reported after the microtask queue drains.
      await act(() => new Promise((resolve) => setTimeout(resolve, 0)))

      expect(listPresets).toHaveBeenCalled()
      expect(unhandled).not.toHaveBeenCalled()
      expect(container.ownerDocument.querySelector('input')).not.toBeNull()
    } finally {
      process.off('unhandledRejection', unhandled)
    }
  })
})
