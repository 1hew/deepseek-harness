/** Keys shared by the workspace-environment locale dictionaries. */
export type WorkspaceEnvironmentLocaleKey =
  | 'button'
  | 'title'
  | 'loading'
  | 'refresh'
  | 'close'
  | 'empty'
  | 'workspace'
  | 'changes'
  | 'local'
  | 'branch'
  | 'commit'
  | 'commitOrPush'
  | 'github'
  | 'readOnly'
  | 'upstream'
  | 'ahead'
  | 'behind'
  | 'source'
  | 'pullRequest'
  | 'pullRequestUnavailable'
  | 'repository'
  | 'notRepository'
  | 'unavailable'
  | 'workspaceNotFound'
  | 'gitUnavailable'
  | 'changedFiles'
  | 'untrackedFiles'
  | 'stagedFiles'
  | 'unstagedFiles'
  | 'none'
  | 'viewAll'

/** Simplified Chinese labels for the workspace-environment panel. */
export const zh: Record<WorkspaceEnvironmentLocaleKey, string> = {
  button: '环境信息',
  title: '环境信息',
  loading: '正在读取工作区状态…',
  refresh: '刷新',
  close: '关闭环境信息',
  empty: '当前没有可用的工作区。',
  workspace: '工作区',
  changes: '变更',
  local: '本地',
  branch: '分支',
  commit: '提交',
  commitOrPush: '提交或推送',
  github: 'GitHub',
  readOnly: '只读',
  upstream: '上游',
  ahead: '领先',
  behind: '落后',
  source: '来源',
  pullRequest: '拉取请求',
  pullRequestUnavailable: '暂未配置 GitHub 状态读取',
  repository: '本地 Git 仓库',
  notRepository: '当前工作区不是 Git 仓库',
  unavailable: '无法读取 Git 状态',
  workspaceNotFound: '工作区不存在',
  gitUnavailable: 'Git 不可用',
  changedFiles: '变更文件',
  untrackedFiles: '未跟踪文件',
  stagedFiles: '已暂存',
  unstagedFiles: '未暂存',
  none: '无',
  viewAll: '查看全部变更',
}

/** English labels for the workspace-environment panel. */
export const en: Record<WorkspaceEnvironmentLocaleKey, string> = {
  button: 'Environment info',
  title: 'Environment info',
  loading: 'Reading workspace status…',
  refresh: 'Refresh',
  close: 'Close environment info',
  empty: 'No workspace is available.',
  workspace: 'Workspace',
  changes: 'Changes',
  local: 'Local',
  branch: 'Branch',
  commit: 'Commit',
  commitOrPush: 'Commit or push',
  github: 'GitHub',
  readOnly: 'Read-only',
  upstream: 'Upstream',
  ahead: 'Ahead',
  behind: 'Behind',
  source: 'Source',
  pullRequest: 'Pull request',
  pullRequestUnavailable: 'GitHub status is not configured',
  repository: 'Local Git repository',
  notRepository: 'The workspace is not a Git repository',
  unavailable: 'Git status is unavailable',
  workspaceNotFound: 'Workspace not found',
  gitUnavailable: 'Git is unavailable',
  changedFiles: 'Changed files',
  untrackedFiles: 'Untracked files',
  stagedFiles: 'Staged',
  unstagedFiles: 'Unstaged',
  none: 'None',
  viewAll: 'View all changes',
}
