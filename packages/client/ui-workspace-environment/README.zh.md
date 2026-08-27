# @deepseek-ai/dsh-client-ui-workspace-environment

[English](README.md) | 中文

面向当前 DSH 工作区的只读 Git 环境信息面板。插件通过现有的 `sidebar.footer.action` slot 增加入口，使用运行时已有的 Workspace/Session 投影解析当前工作区，再请求 Host 侧的 `workspaceEnvironment/inspect` 快照。它不替换侧边栏、会话区或详情栏。

面板展示本地来源、当前分支、增删行数、只读的提交/推送状态，并明确显示 GitHub 拉取请求状态暂未配置。插件不提供提交、推送、拉取、切换、重置或合并操作。

## Model Experience

None, as this browser-only package renders a user interface and does not add prompts, tools, messages, or provider requests.

#### KV Cache effect

None; the panel does not assemble model input.

## Known Limitations and Deferred Work

- **按需刷新**——面板在打开和用户点击刷新时读取，不监听文件系统变化。
- **仅本地状态**——暂不查询拉取请求，直到认证后的外部服务契约确定后再接入。
- **入口位置**——首版使用已有的侧边栏底部 action slot；未来若增加会话头部 slot，可在不改 Host Remote 的情况下迁移入口。
