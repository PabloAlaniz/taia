import { describe, expect, it } from 'vitest'
import { formatTimeLeft, nextCronRun } from '@taia/core/cron-schedule'

// Wednesday, 23 December 2026, 10:20:30
const NOW = new Date(2026, 11, 23, 10, 20, 30)

describe('nextCronRun', () => {
  it.each([
    ['* * * * *', new Date(2026, 11, 23, 10, 21)],
    ['0,30 * * * *', new Date(2026, 11, 23, 10, 30)],
    ['*/15 * * * *', new Date(2026, 11, 23, 10, 30)],
    ['5/20 * * * *', new Date(2026, 11, 23, 10, 25)],
    ['0-10/5 * * * *', new Date(2026, 11, 23, 11, 0)],
    ['0 */6 * * *', new Date(2026, 11, 23, 12, 0)],
    ['0 9 * * *', new Date(2026, 11, 24, 9, 0)],
    ['20 10 * * *', new Date(2026, 11, 24, 10, 20)],
    ['0 9 * * 1-5', new Date(2026, 11, 24, 9, 0)],
    ['0 9 * * 0', new Date(2026, 11, 27, 9, 0)],
    ['0 9 * * 7', new Date(2026, 11, 27, 9, 0)],
    ['0 0 1 * *', new Date(2027, 0, 1, 0, 0)],
    ['0 0 31 2,3 *', new Date(2027, 2, 31, 0, 0)],
    ['0 0 29 2 *', new Date(2028, 1, 29, 0, 0)],
    // Both day fields: the 1st or any Friday.
    ['0 9 1 * 5', new Date(2026, 11, 25, 9, 0)],
  ])('%s', (expression, expected) => {
    expect(nextCronRun(expression, NOW)).toEqual(expected)
  })

  it.each([
    '',
    'invalid',
    '0 9 * *',
    '0 0 9 * * *',
    '99 * * * *',
    '0 24 * * *',
    '*/0 * * * *',
    '30-10 * * * *',
    '0 9 * * MON',
    '@daily',
    '0 0 31 2 *',
  ])('gives null for %j', (expression) => {
    expect(nextCronRun(expression, NOW)).toBeNull()
  })
})

describe('formatTimeLeft', () => {
  it.each([
    [12_000, '12s'],
    [270_000, '4m 30s'],
    [18_600_000, '5h 10m'],
    [183_600_000, '2d 3h'],
  ])('%i ms is %s', (ms, text) => {
    expect(formatTimeLeft(ms)).toBe(text)
  })
})
