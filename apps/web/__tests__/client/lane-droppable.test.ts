import { describe, expect, it } from 'vitest'
import { columnOfLaneDroppable, laneDroppableId } from '@/lib/lane-droppable'

describe('lane drop targets', () => {
  it.each([
    ['agent-1', 'DONE'],
    ['team:agent-1', 'DONE'],
    ['agent-1', 'qa:review'],
    ['team:agent-1', 'qa:review'],
  ])('lane %s keeps column %s', (lane, column) => {
    expect(columnOfLaneDroppable(laneDroppableId(lane, column))).toBe(column)
  })
})
