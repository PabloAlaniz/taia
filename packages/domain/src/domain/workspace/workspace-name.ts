// Workspace names are unique, ignoring case and outer spaces — pure, no I/O.

const nameKey = (name: string) => name.trim().toLowerCase()

export function isWorkspaceNameTaken(name: string, existing: readonly string[]): boolean {
  const key = nameKey(name)
  return existing.some((other) => nameKey(other) === key)
}

/** `name`, or `name 2`, `name 3`… when it is already taken. */
export function freeWorkspaceName(name: string, existing: readonly string[]): string {
  let candidate = name
  for (let n = 2; isWorkspaceNameTaken(candidate, existing); n++) candidate = `${name} ${n}`
  return candidate
}
