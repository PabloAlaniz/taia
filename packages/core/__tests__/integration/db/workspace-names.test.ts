/**
 * Integration test: unique workspace names on a real PostgreSQL.
 *
 * Requires: pnpm db:test:up (Postgres de test en localhost:5433)
 */

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import {
  cleanupTestPool,
  dropAllTables,
  getTestPool,
  runAllMigrations,
  testDBAvailable,
} from './test-db-helper'

vi.mock('../../../src/db/pool', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../src/db/pool')>()),
  pool: getTestPool(),
}))

const service = await import('../../../src/services/workspace.service')

describe.skipIf(!testDBAvailable)('workspace names (integration)', () => {
  beforeAll(async () => {
    await dropAllTables()
    await runAllMigrations()
  })

  afterAll(async () => {
    await dropAllTables()
    await cleanupTestPool()
  })

  it('rejects a repeated name, also when the default workspace has it', async () => {
    const first = await service.createWorkspaceFromPreset('Ventas', 'preset-personalizado')
    expect(first.is_default).toBe(true)

    await expect(
      service.createWorkspaceFromPreset('ventas', 'preset-personalizado'),
    ).rejects.toMatchObject({ statusCode: 409, code: 'WORKSPACE_NAME_TAKEN' })
    expect(await service.listWorkspaces()).toHaveLength(1)
  })

  it('accepts different names that share a slug', async () => {
    const plain = await service.createCustomWorkspace('C')
    const plus = await service.createCustomWorkspace('C++')
    expect([plain.slug, plus.slug]).toEqual(['c', 'c-2'])
  })
})
