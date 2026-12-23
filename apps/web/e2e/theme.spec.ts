import { expect, test, type Page } from '@playwright/test'

const LIGHT = 'rgb(231, 235, 238)'
const DARK = 'rgb(17, 21, 25)'

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test('the theme is applied, remembered and rendered by the server', async ({ page, context }) => {
  const problems: string[] = []
  const record = (text: string) => {
    if (/hydrat|React error/i.test(text)) problems.push(text)
  }
  page.on('console', (message) => record(message.text()))
  page.on('pageerror', (error) => record(error.message))

  // The system preference alone does not change the default.
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/sessions')
  expect(await background(page)).toBe(LIGHT)

  await page.getByRole('button', { name: 'Cambiar a tema oscuro' }).click()
  expect(await background(page)).toBe(DARK)

  // No flash: the HTML already comes with the theme.
  const html = await (await page.request.get('/sessions')).text()
  expect(html).toMatch(/<html[^>]* data-theme="dark"/)

  await page.reload()
  expect(await background(page)).toBe(DARK)
  await expect(page.getByRole('button', { name: 'Cambiar a tema claro' })).toBeVisible()

  // "System" follows the preference without a reload.
  await context.addCookies([{ name: 'taia-theme', value: 'system', url: page.url() }])
  await page.reload()
  expect(await background(page)).toBe(DARK)
  await page.emulateMedia({ colorScheme: 'light' })
  expect(await background(page)).toBe(LIGHT)
  await expect(page.getByRole('button', { name: 'Cambiar a tema oscuro' })).toBeVisible()

  expect(problems).toEqual([])
})
