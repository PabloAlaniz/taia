// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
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

  describe('name suggested by the preset', () => {
    const preset = (id: string, name: string) => ({ id, name, icon: '📌', columns: [] })

    async function renderWithPresets() {
      listPresets.mockResolvedValue({
        presets: [preset('sales', 'Ventas'), preset('marketing', 'Marketing')],
      })
      render(
        <NextIntlClientProvider locale="es" onError={() => {}}>
          <CreateWorkspaceModal open onClose={() => {}} />
        </NextIntlClientProvider>,
      )
      await screen.findByRole('button', { name: /Ventas/ })
    }

    const nameInput = () => screen.getByLabelText('workspaceForm.name')
    const pick = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))
    const type = (value: string) => fireEvent.change(nameInput(), { target: { value } })
    const createButton = () => screen.getByRole('button', { name: 'workspaceForm.create' })

    it('fills the name, so the workspace can be created right away', async () => {
      await renderWithPresets()
      expect(createButton()).toHaveProperty('disabled', true)

      pick(/Ventas/)

      expect(nameInput()).toHaveProperty('value', 'Ventas')
      expect(createButton()).toHaveProperty('disabled', false)
    })

    it('follows the selected preset until the name is edited', async () => {
      await renderWithPresets()
      pick(/Ventas/)
      pick(/Marketing/)
      expect(nameInput()).toHaveProperty('value', 'Marketing')

      type('Mi equipo')
      pick(/Ventas/)
      expect(nameInput()).toHaveProperty('value', 'Mi equipo')
    })

    it('keeps a name typed before choosing the preset', async () => {
      await renderWithPresets()
      type('Mi equipo')
      pick(/Ventas/)
      expect(nameInput()).toHaveProperty('value', 'Mi equipo')
    })
  })
})
