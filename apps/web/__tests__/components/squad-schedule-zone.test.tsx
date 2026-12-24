// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SquadMember } from '@/client/features/squad/types'
import messages from '@/messages/es.json'

vi.mock('@/lib/use-runtime-status', () => ({
  useRuntimeStatus: () => ({ configured: true }),
}))

import { SquadAgentCard } from '@/client/features/squad/SquadAgentCard'

type Cron = NonNullable<SquadMember['cron']>

function renderCard(cron?: Partial<Cron>) {
  const member: SquadMember = {
    id: 'agent-1',
    name: 'Agente',
    type: 'cron',
    enabled: true,
    tasks: { assigned: 0, inProgress: 0, review: 0, done: 0 },
    ...(cron && { cron: { id: 'c', enabled: true, schedule: '0 9 * * *', ...cron } }),
  }
  render(
    <NextIntlClientProvider locale="es" messages={messages} timeZone="UTC">
      <SquadAgentCard
        member={member}
        focused
        onUpdate={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    </NextIntlClientProvider>,
  )
  return screen.getByRole('button', { name: new RegExp(`^${messages.squad.scheduleSection}`) })
}

afterEach(cleanup)

describe('the zone of a schedule', () => {
  it('is shown next to the time', () => {
    const section = renderCard({ scheduleRaw: '0 9 * * *', tz: 'America/Argentina/Buenos_Aires' })
    expect(section).toHaveTextContent('0 9 * * * · America/Argentina/Buenos_Aires')
  })

  it('is the one of the runtime when the schedule has none', () => {
    expect(renderCard({ scheduleRaw: '0 9 * * *' })).toHaveTextContent(messages.squad.runtimeZone)
  })

  it('is left out of an interval, which has no time of day', () => {
    expect(renderCard({ schedule: 'every 2h' })).not.toHaveTextContent(messages.squad.runtimeZone)
  })

  it('says where the zone of a new schedule comes from', () => {
    fireEvent.click(renderCard())
    expect(screen.getByText(new RegExp(messages.squad.newCronZone))).toBeInTheDocument()
  })
})
