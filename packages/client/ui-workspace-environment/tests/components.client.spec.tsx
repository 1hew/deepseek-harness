// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WorkspaceEnvironmentPanel } from '../src/client/WorkspaceEnvironmentPanel.tsx'
import type {
  WorkspaceEnvironmentPanelInjected,
  WorkspaceEnvironmentPanelProps,
} from '../src/client/WorkspaceEnvironmentPanel.tsx'
import { en, type WorkspaceEnvironmentLocaleKey } from '../src/client/locales.ts'
import type { SessionListState, WorkspaceListState } from '@deepseek-ai/dsh-client-runtime/client'

afterEach(cleanup)

type Snapshot = Awaited<ReturnType<WorkspaceEnvironmentPanelInjected['inspect']>>
const t = (key: WorkspaceEnvironmentLocaleKey): string => en[key]

const workspace = {
  workspaceId: 'workspace-1',
  path: 'C:\\repo',
  title: 'repo',
  sessionIds: ['session-1'],
  createdAt: '2026-08-27T00:00:00.000Z',
  updatedAt: '2026-08-27T00:00:00.000Z',
}

const sessions = {
  current: 'session-1',
  byId: {
    'session-1': { cwd: 'C:\\repo' },
  },
} as unknown as SessionListState

const workspaces = {
  items: [workspace],
  recentWorkspaceId: 'workspace-1',
} as unknown as WorkspaceListState

function props(inspect: WorkspaceEnvironmentPanelInjected['inspect']): WorkspaceEnvironmentPanelProps {
  return {
    wide: true,
    t,
    inspect,
    useSessions: selector => selector(sessions),
    useWorkspaces: selector => selector(workspaces),
  } as WorkspaceEnvironmentPanelProps
}

const SNAPSHOT = {
  status: 'ready',
  workspaceId: 'workspace-1',
  path: 'C:\\repo',
  repositoryRoot: 'C:\\repo',
  branch: 'main',
  commit: 'abc1234',
  upstream: 'origin/main',
  ahead: 2,
  behind: 1,
  additions: 1087,
  deletions: 39,
  changedFiles: 12,
  untrackedFiles: 2,
  stagedFiles: 4,
  unstagedFiles: 8,
  pullRequest: { status: 'unavailable', reason: 'not-configured' },
} as const as Snapshot

describe('WorkspaceEnvironmentPanel', () => {
  it('opens beside the sidebar and renders the current workspace Git snapshot', async () => {
    const inspect = vi.fn(async () => SNAPSHOT)
    render(<WorkspaceEnvironmentPanel {...props(inspect)} />)

    fireEvent.click(screen.getByRole('button', { name: en.button }))
    expect(screen.getByRole('dialog', { name: en.title })).toBeTruthy()
    await waitFor(() => { expect(inspect).toHaveBeenCalledWith('workspace-1') })
    expect(screen.getByText('main')).toBeTruthy()
    expect(screen.getByText('+1,087')).toBeTruthy()
    expect(screen.getByText('-39')).toBeTruthy()
    expect(screen.getByText(en.pullRequestUnavailable)).toBeTruthy()
    expect(screen.getByText(en.viewAll)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: en.refresh }))
    await waitFor(() => { expect(inspect).toHaveBeenCalledTimes(2) })
  })

  it('shows a generic error without exposing the Remote error text', async () => {
    const inspect = vi.fn<WorkspaceEnvironmentPanelInjected['inspect']>()
      .mockRejectedValue(new Error('private transport detail'))
    render(<WorkspaceEnvironmentPanel {...props(inspect)} />)

    fireEvent.click(screen.getByRole('button', { name: en.button }))
    expect((await screen.findByRole('alert')).textContent).toBe(en.unavailable)
    expect(screen.queryByText('private transport detail')).toBeNull()
  })

  it('does not update after an in-flight read resolves after unmount', async () => {
    const deferred = Promise.withResolvers<Snapshot>()
    const inspect = vi.fn(() => deferred.promise)
    const view = render(<WorkspaceEnvironmentPanel {...props(inspect)} />)
    fireEvent.click(screen.getByRole('button', { name: en.button }))
    view.unmount()
    await act(async () => { deferred.resolve(SNAPSHOT) })
  })
})
