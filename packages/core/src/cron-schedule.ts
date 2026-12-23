// Next run of a five-field cron expression, in the server's time zone. Covers
// the standard syntax with numbers: lists, ranges and steps. Anything else
// (names, seconds, @daily) gives null, so callers show nothing instead of a
// wrong time.

const FIELD_RANGES = [
  [0, 59], // minute
  [0, 23], // hour
  [1, 31], // day of month
  [1, 12], // month
  [0, 7], // day of week: 0 and 7 are Sunday
] as const

const PART = /^(?:\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/

/** February 29 can be eight years away (1896 to 1904, 2096 to 2104). */
const MAX_DAYS = 366 * 8

function parseField(field: string, [min, max]: readonly [number, number]): Set<number> | null {
  const values = new Set<number>()
  for (const part of field.split(',')) {
    const match = PART.exec(part)
    if (!match) return null
    const [, from, to, every] = match
    const step = every === undefined ? 1 : Number(every)
    const start = from === undefined ? min : Number(from)
    // "5" is one value; "5/10" runs from 5 to the end of the field.
    const single = from !== undefined && to === undefined && every === undefined
    const end = to !== undefined ? Number(to) : single ? start : max
    if (step < 1 || start < min || end > max || start > end) return null
    for (let value = start; value <= end; value += step) values.add(value)
  }
  return values
}

export function nextCronRun(expression: string, after: Date): Date | null {
  const fields = expression.trim().split(/\s+/)
  if (fields.length !== FIELD_RANGES.length) return null
  const parsed = FIELD_RANGES.map((range, i) => parseField(fields[i] ?? '', range))
  const [minutes, hours, monthDays, months, weekDays] = parsed
  if (!minutes || !hours || !monthDays || !months || !weekDays) return null
  if (weekDays.has(7)) weekDays.add(0)

  // Cron rule: with both day fields restricted, matching either one is enough.
  const anyMonthDay = fields[2]?.startsWith('*')
  const anyWeekDay = fields[4]?.startsWith('*')
  const dayMatches = (day: Date) => {
    const inMonth = monthDays.has(day.getDate())
    const inWeek = weekDays.has(day.getDay())
    return anyMonthDay || anyWeekDay ? inMonth && inWeek : inMonth || inWeek
  }

  const sortedHours = [...hours].sort((a, b) => a - b)
  const sortedMinutes = [...minutes].sort((a, b) => a - b)
  for (let offset = 0; offset <= MAX_DAYS; offset++) {
    const day = new Date(after.getFullYear(), after.getMonth(), after.getDate() + offset)
    if (!months.has(day.getMonth() + 1) || !dayMatches(day)) continue
    for (const hour of sortedHours) {
      for (const minute of sortedMinutes) {
        const run = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute)
        if (run > after) return run
      }
    }
  }
  return null
}

/** Time left in its two largest units: "2d 3h", "5h 10m", "4m 30s", "12s". */
export function formatTimeLeft(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`
  return `${seconds}s`
}
