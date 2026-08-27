import { describe, expect, it } from 'vitest'
import { inspectGitWorkspace, NotGitRepositoryError, type GitCommandRunner } from '../src/git-status.ts'

function scripted(outputs: Record<string, string | Error>): GitCommandRunner {
  return async (_cwd, args) => {
    const key = args.join(' ')
    const value = outputs[key]
    if (value instanceof Error) throw value
    if (value === undefined) throw new Error(`unexpected command: ${key}`)
    return value
  }
}

describe('inspectGitWorkspace', () => {
  it('projects branch, ahead/behind, line changes, and file state counts', async () => {
    const snapshot = await inspectGitWorkspace('workspace-1', 'C:\\repo', scripted({
      'rev-parse --show-toplevel': 'C:\\repo\n',
      'status --porcelain=v2 --branch --untracked-files=normal': [
        '# branch.oid abc123',
        '# branch.head main',
        '# branch.upstream origin/main',
        '# branch.ab +2 -1',
        '1 .M N... 100644 100644 100644 abc def file.ts',
        '1 M. N... 100644 100644 100644 abc def staged.ts',
        '? new.txt',
        'u UU N... 100644 100644 100644 100644 abc def ghi conflict.ts',
        '',
      ].join('\n'),
      'diff --no-ext-diff --no-textconv --numstat HEAD --': [
        '12\t3\tfile.ts',
        '4\t5\tstaged.ts',
        '-\t-\tbinary.dat',
        '',
      ].join('\n'),
      'rev-parse --short HEAD': 'abc1234\n',
    }))

    expect(snapshot).toEqual({
      status: 'ready',
      workspaceId: 'workspace-1',
      path: 'C:\\repo',
      repositoryRoot: 'C:\\repo',
      branch: 'main',
      commit: 'abc1234',
      upstream: 'origin/main',
      ahead: 2,
      behind: 1,
      additions: 16,
      deletions: 8,
      changedFiles: 4,
      untrackedFiles: 1,
      stagedFiles: 2,
      unstagedFiles: 2,
      pullRequest: { status: 'unavailable', reason: 'not-configured' },
    })
  })

  it('leaves detached branch and upstream fields absent', async () => {
    const snapshot = await inspectGitWorkspace('workspace-2', '/repo', scripted({
      'rev-parse --show-toplevel': '/repo\n',
      'status --porcelain=v2 --branch --untracked-files=normal': '# branch.oid abc\n# branch.head (detached)\n',
      'diff --no-ext-diff --no-textconv --numstat HEAD --': '',
      'rev-parse --short HEAD': 'abc\n',
    }))

    expect(snapshot.status).toBe('ready')
    expect(snapshot.branch).toBeUndefined()
    expect(snapshot.upstream).toBeUndefined()
    expect(snapshot.ahead).toBeUndefined()
    expect(snapshot.behind).toBeUndefined()
  })

  it('rejects a directory that is not a Git worktree', async () => {
    await expect(inspectGitWorkspace('workspace-3', '/tmp/plain', scripted({
      'rev-parse --show-toplevel': new Error('not a repository'),
    }))).rejects.toBeInstanceOf(NotGitRepositoryError)
  })
})
