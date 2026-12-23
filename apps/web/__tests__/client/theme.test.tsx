// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))

import { ThemeToggle } from '@/components/atoms/theme-toggle'
import { parseTheme } from '@/lib/theme'
import { useTheme } from '@/lib/use-theme'

const system = Object.assign(new EventTarget(), { matches: false })

function setSystemDark(dark: boolean) {
  system.matches = dark
  system.dispatchEvent(new Event('change'))
}

function Look() {
  return <output>{useTheme().isDark ? 'dark' : 'light'}</output>
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => system)
  system.matches = false
  document.documentElement.dataset.theme = 'light'
  document.cookie = 'taia-theme=;path=/;max-age=0'
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('parseTheme', () => {
  it.each(['light', 'dark', 'system'])('accepts %s', (theme) => {
    expect(parseTheme(theme)).toBe(theme)
  })

  it.each([undefined, '', 'blue', '"><script>'])('falls back to light for %j', (value) => {
    expect(parseTheme(value)).toBe('light')
  })
})

describe('choosing a theme', () => {
  it.each(['dark', 'system', 'light'])('applies and remembers %s', (theme) => {
    render(<ThemeToggle />)

    fireEvent.click(screen.getByRole('button', { name: theme }))

    expect(document.documentElement).toHaveAttribute('data-theme', theme)
    expect(document.cookie).toContain(`taia-theme=${theme}`)
    expect(screen.getByRole('button', { name: theme })).toHaveAttribute('aria-pressed', 'true')
  })

  it('updates every control on the page', () => {
    render(
      <>
        <ThemeToggle />
        <Look />
      </>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'dark' }))
    expect(screen.getByRole('status')).toHaveTextContent('dark')
  })
})

describe('system theme', () => {
  it('is followed when chosen', () => {
    document.documentElement.dataset.theme = 'system'
    render(<Look />)
    expect(screen.getByRole('status')).toHaveTextContent('light')

    act(() => setSystemDark(true))
    expect(screen.getByRole('status')).toHaveTextContent('dark')
  })

  it('is ignored when a theme was picked', () => {
    render(<Look />)
    act(() => setSystemDark(true))
    expect(screen.getByRole('status')).toHaveTextContent('light')
  })
})
