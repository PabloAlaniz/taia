// Drop targets of the grouped board: one per lane and column. The lane id is
// encoded so the first ":" is always the separator; agent ids that come from a
// runtime and column slugs may contain one.

export function laneDroppableId(laneId: string, columnSlug: string): string {
  return `${encodeURIComponent(laneId)}:${columnSlug}`
}

export function columnOfLaneDroppable(droppableId: string): string {
  return droppableId.slice(droppableId.indexOf(':') + 1)
}
