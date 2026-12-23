export const THEMES = ['light', 'dark', 'system'] as const
export type Theme = (typeof THEMES)[number]

/** Read by the server, so the first HTML already has the chosen theme. */
export const THEME_COOKIE = 'taia-theme'

/** Anything that is not a known theme (no cookie, an edited one) is light. */
export function parseTheme(value: string | undefined): Theme {
  return THEMES.find((theme) => theme === value) ?? 'light'
}
