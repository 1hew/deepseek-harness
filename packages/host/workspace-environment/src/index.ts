/** Read-only Git state projected for the Web environment information panel. */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { Context } from '@deepseek-ai/cordis'
import type { WorkspaceId } from '@deepseek-ai/dsh-workspace'
import { TypertRemoteService, Remote } from '@deepseek-ai/dsh-typert-protocol'
import type { WorkspaceEnvironmentRequest, WorkspaceEnvironmentSnapshot } from './types.ts'
import { inspectGitWorkspace } from './git-status.ts'

const execFileAsync = promisify(execFile)

/** Run one fixed-argv Git command with credentials removed from its environment. */
async function runGit(cwd: string, args: readonly string[]): Promise<string> {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !/(key|secret|token|password)/i.test(key)),
  )
  env.GIT_OPTIONAL_LOCKS = '0'
  const result = await execFileAsync('git', [...args], {
    cwd,
    env,
    timeout: 5000,
    windowsHide: true,
    maxBuffer: 1024 * 1024,
    shell: false,
  })
  return result.stdout
}

/**
 * Host Remote gateway for read-only current-workspace Git state.
 *
 * The workspace id is resolved through the durable WorkspaceRegistry instead
 * of accepting an arbitrary browser-supplied path. Every Git command is fixed
 * to a read-only argv and runs with optional Git locks disabled.
 */
export class WorkspaceEnvironmentGateway extends TypertRemoteService {
  static inject = ['workspaceRegistry']

  constructor(ctx: Context) {
    super(ctx, 'workspaceEnvironment')
  }

  /**
   * Inspect one registered workspace without mutating its repository.
   * @param request - Durable workspace identity selected by the Web client.
   * @returns Current Git state or a stable unavailable result.
   */
  @Remote('inspect')
  async inspect(request: WorkspaceEnvironmentRequest): Promise<WorkspaceEnvironmentSnapshot> {
    const workspace = this.ctx.workspaceRegistry.get(request.workspaceId as WorkspaceId)
    if (workspace === undefined) {
      return {
        status: 'unavailable',
        reason: 'workspace-not-found',
        workspaceId: request.workspaceId,
        path: '',
        additions: 0,
        deletions: 0,
        changedFiles: 0,
        untrackedFiles: 0,
        stagedFiles: 0,
        unstagedFiles: 0,
        pullRequest: { status: 'unavailable', reason: 'not-configured' },
      }
    }

    try {
      return await inspectGitWorkspace(request.workspaceId, workspace.path, runGit)
    } catch {
      return {
        status: 'unavailable',
        reason: 'git-unavailable',
        workspaceId: request.workspaceId,
        path: workspace.path,
        additions: 0,
        deletions: 0,
        changedFiles: 0,
        untrackedFiles: 0,
        stagedFiles: 0,
        unstagedFiles: 0,
        pullRequest: { status: 'unavailable', reason: 'not-configured' },
      }
    }
  }
}

export default WorkspaceEnvironmentGateway
