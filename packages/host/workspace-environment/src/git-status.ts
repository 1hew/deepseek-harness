/** Parse the bounded, read-only Git commands used by the environment panel. */

import type { WorkspaceEnvironmentSnapshot } from './types.ts'

/** Minimal command seam used by production and deterministic unit tests. */
export type GitCommandRunner = (cwd: string, args: readonly string[]) => Promise<string>

/** Error surfaced when the requested directory is not a Git worktree. */
export class NotGitRepositoryError extends Error {
  constructor(readonly path: string) {
    super(`not a Git repository: ${path}`)
    this.name = 'NotGitRepositoryError'
  }
}

/**
 * Read the current Git repository without changing its index or worktree.
 * @param workspaceId - Durable DSH Workspace identity.
 * @param path - Canonical Workspace path.
 * @param run - Fixed-argv command runner.
 * @returns Point-in-time environment data.
 */
export async function inspectGitWorkspace(
  workspaceId: string,
  path: string,
  run: GitCommandRunner,
): Promise<WorkspaceEnvironmentSnapshot> {
  let repositoryRoot: string
  try {
    repositoryRoot = (await run(path, ['rev-parse', '--show-toplevel'])).trim()
  } catch {
    throw new NotGitRepositoryError(path)
  }
  if (repositoryRoot === '') throw new NotGitRepositoryError(path)

  const [statusOutput, diffOutput, commitOutput] = await Promise.all([
    run(path, ['status', '--porcelain=v2', '--branch', '--untracked-files=normal']),
    run(path, ['diff', '--no-ext-diff', '--no-textconv', '--numstat', 'HEAD', '--']),
    run(path, ['rev-parse', '--short', 'HEAD']),
  ])
  const status = parseStatus(statusOutput)
  const diff = parseNumstat(diffOutput)
  return {
    status: 'ready',
    workspaceId,
    path,
    repositoryRoot,
    ...status,
    ...diff,
    ...(commitOutput.trim() === '' ? {} : { commit: commitOutput.trim() }),
    pullRequest: { status: 'unavailable', reason: 'not-configured' },
  }
}

interface ParsedStatus {
  readonly branch?: string
  readonly upstream?: string
  readonly ahead?: number
  readonly behind?: number
  readonly changedFiles: number
  readonly untrackedFiles: number
  readonly stagedFiles: number
  readonly unstagedFiles: number
}

interface ParsedDiff {
  readonly additions: number
  readonly deletions: number
}

function parseNumstat(output: string): ParsedDiff {
  let additions = 0
  let deletions = 0
  for (const line of output.split(/\r?\n/)) {
    const [added, deleted] = line.split('\t', 3)
    if (added === undefined || deleted === undefined || added === '-' || deleted === '-') continue
    const addedLines = Number.parseInt(added, 10)
    const deletedLines = Number.parseInt(deleted, 10)
    if (Number.isFinite(addedLines)) additions += addedLines
    if (Number.isFinite(deletedLines)) deletions += deletedLines
  }
  return { additions, deletions }
}

function parseStatus(output: string): ParsedStatus {
  let branch: string | undefined
  let upstream: string | undefined
  let ahead: number | undefined
  let behind: number | undefined
  let changedFiles = 0
  let untrackedFiles = 0
  let stagedFiles = 0
  let unstagedFiles = 0

  for (const line of output.split(/\r?\n/)) {
    if (line.startsWith('# branch.head ')) {
      const value = line.slice('# branch.head '.length).trim()
      branch = value === '(detached)' ? undefined : value || undefined
      continue
    }
    if (line.startsWith('# branch.upstream ')) {
      upstream = line.slice('# branch.upstream '.length).trim() || undefined
      continue
    }
    if (line.startsWith('# branch.ab ')) {
      const match = line.match(/^# branch\.ab ([+-]\d+) ([+-]\d+)$/)
      const aheadValue = match?.[1]
      const behindValue = match?.[2]
      if (aheadValue !== undefined && behindValue !== undefined) {
        ahead = Number.parseInt(aheadValue.slice(1), 10)
        behind = Number.parseInt(behindValue.slice(1), 10)
      }
      continue
    }
    if (line.startsWith('? ')) {
      changedFiles += 1
      untrackedFiles += 1
      continue
    }
    if (line.startsWith('u ')) {
      const xy = line.slice(2, 4)
      changedFiles += 1
      if (xy[0] !== '.') stagedFiles += 1
      if (xy[1] !== '.') unstagedFiles += 1
      continue
    }
    if (line.startsWith('1 ') || line.startsWith('2 ')) {
      const xy = line.slice(2, 4)
      changedFiles += 1
      if (xy[0] !== '.') stagedFiles += 1
      if (xy[1] !== '.') unstagedFiles += 1
    }
  }

  return {
    ...(branch === undefined ? {} : { branch }),
    ...(upstream === undefined ? {} : { upstream }),
    ...(ahead === undefined ? {} : { ahead }),
    ...(behind === undefined ? {} : { behind }),
    changedFiles,
    untrackedFiles,
    stagedFiles,
    unstagedFiles,
  }
}
