# Agent Note: 只读工作区环境信息面板

Status: implemented

[English](2026-08-27-workspace-environment-info-panel.md) | 中文

## Problem

DSH Web 会把会话归入 Workspace，但当前界面没有展示当前对话所依赖的代码仓库状态：变更行数、当前分支、本地仓库状态和来源。通过模型的 shell 工具读取会让 UI 依赖面向模型的能力，也会把命令输出带入对话，无法形成稳定的用户面板。直接修改现有 DSH 侧边栏或安装补丁运行时，也会把功能绑定到主应用的更新路径。

## Decision

已交付的实现由两个独立包组成：`@deepseek-ai/dsh-host-workspace-environment` 持有只读的 `workspaceEnvironment/inspect` Remote，`@deepseek-ai/dsh-client-ui-workspace-environment` 持有浏览器面板。Host 接受持久化 Workspace ID，通过 `ctx.workspaceRegistry` 解析规范路径，使用固定参数的 Git 读取命令，并关闭可选 Git 锁、移除凭据形状的环境变量。Client 使用已有运行时投影解析当前 Session Workspace，通过 `sidebar.footer.action` 增加入口，不替换侧边栏、会话区或详情栏的 owner。

面板展示变更行数、本地状态、分支、只读的提交/推送提示、明确的 GitHub 拉取请求不可用状态、本地 Web 来源和查看全部标签。面板在打开或手动刷新时读取。Remote 和 UI 均不提供提交、推送、拉取、切换、重置、合并、fetch 或 GitHub 访问路径。

功能只通过 `packages/bundle/web-app/cordis.patch.yml` 注册到 Web bundle。它使用仓库已有的 Host/Client aggregate 构建，不修改已安装的 DSH profile 模块，也不要求修改 DSH `master` 工作树。

## Alternatives considered

**直接修改 `ui-workspace` 或侧边栏 shell。** 否决，因为 Git 投影是独立职责，shell 修改会使后续 DSH 更新携带无关的仓库状态逻辑。

**通过现有面向模型的 shell 工具运行 `git`。** 否决，因为这会让用户面板依赖模型权限，并把原始命令输出经由对话传递，而不是使用类型化 Remote。

**浏览器或 Host 每次刷新都访问 GitHub。** 暂缓，因为认证、仓库身份和隐私策略尚未确定。当前面板将该状态明确显示为不可用，不发起外部请求。

**把功能放在仓库外的本地 profile patch。** 否决作为交付方案，因为 DSH 源码已经提供稳定的 Host Remote 和 Client slot 扩展点；仓库内的独立包可以独立构建和版本化，不需要修改主应用 owner。

## Consequences

Web bundle 增加一个 Host Remote 包、一个 Client UI 包和对应的 `api-remotes` 组装项。首版面板是按需读取、锚定在侧边栏的；未来若增加专用会话头部 slot，可以在不改变 Remote 契约的情况下迁移入口。GitHub 拉取请求状态在独立的认证 provider 契约获批前保持不可用。仓库写操作按实现结构排除在功能之外。

## Testing

Git 解析器使用确定性测试覆盖分支、上游、ahead/behind、行数、已暂存/未暂存文件、未跟踪文件、detached HEAD 和非仓库错误。Client 组件测试覆盖打开面板、选择当前 Workspace、刷新、Remote 失败的通用错误展示和请求进行中卸载。Host 与 Client aggregate 构建会编译生成的 Remote 和浏览器 bundle。
