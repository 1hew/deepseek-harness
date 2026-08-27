/** Public wire payloads for the read-only workspace environment Remote. */

/** Request for one durable DSH Workspace. */
export interface WorkspaceEnvironmentRequest {
  readonly workspaceId: string
}

/** GitHub pull-request data is intentionally deferred from the local-only MVP. */
export interface WorkspacePullRequestUnavailable {
  readonly status: 'unavailable'
  readonly reason: 'not-configured'
}

/** Point-in-time Git state displayed by the Web environment information panel. */
export interface WorkspaceEnvironmentSnapshot {
  readonly status: 'ready' | 'not-repository' | 'unavailable'
  readonly reason?: 'workspace-not-found' | 'git-unavailable'
  readonly workspaceId: string
  readonly path: string
  readonly repositoryRoot?: string
  readonly branch?: string
  readonly commit?: string
  readonly upstream?: string
  readonly ahead?: number
  readonly behind?: number
  readonly additions: number
  readonly deletions: number
  readonly changedFiles: number
  readonly untrackedFiles: number
  readonly stagedFiles: number
  readonly unstagedFiles: number
  readonly pullRequest: WorkspacePullRequestUnavailable
}
