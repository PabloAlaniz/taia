import { describe, expect, it } from 'vitest'

import {
  freeWorkspaceName,
  isWorkspaceNameTaken,
} from '../../../../src/domain/workspace/workspace-name'

describe('workspace names', () => {
  it('ignores case and outer spaces', () => {
    expect(isWorkspaceNameTaken(' ventas ', ['Ventas'])).toBe(true)
    expect(isWorkspaceNameTaken('Ventas 2', ['Ventas'])).toBe(false)
  })

  it('keeps a free name and numbers a taken one', () => {
    expect(freeWorkspaceName('Ventas', ['Marketing'])).toBe('Ventas')
    expect(freeWorkspaceName('Ventas', ['Ventas'])).toBe('Ventas 2')
    expect(freeWorkspaceName('Ventas', ['ventas', 'Ventas 2'])).toBe('Ventas 3')
  })
})
