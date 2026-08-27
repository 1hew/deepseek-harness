# @deepseek-ai/dsh-host-workspace-environment

[English](README.md) | 中文

面向 Web 环境信息面板的只读 Git Workspace 投影。插件只接受已注册的 Workspace ID，通过 `ctx.workspaceRegistry` 解析规范路径，使用固定参数的 Git 读取命令返回当前分支、短提交号、上下游差异、文件变更统计和本地路径。不会执行提交、推送、拉取、切换、重置或合并。

## Model Experience

None, as this Host-only package contributes a browser Remote projection and no prompt, tool, message, or provider request.

#### KV Cache effect

None; this package never assembles model input.

## Known Limitations and Deferred Work

- **仅按请求读取**——文件变化不会主动推送到浏览器，客户端需要重新读取。
- **暂不读取 GitHub**——拉取请求状态明确返回未配置，不访问外部服务。
- **仅只读**——不提供任何仓库写操作。