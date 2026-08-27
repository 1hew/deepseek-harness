# @deepseek-ai/dsh-client-ui-workspace-environment
English | [中文](README.zh.md)

Read-only Web panel for the current DSH Workspace's local Git environment. It contributes one `sidebar.footer.action` entry, resolves the current Session Workspace from the existing runtime hooks, and requests a point-in-time `workspaceEnvironment/inspect` snapshot from the Host Remote. The panel does not replace the sidebar, conversation, or details surface.

The panel displays the local source, current branch, tracked additions/deletions, read-only commit/push status, and an explicit unavailable state for GitHub pull-request information. It has no commit, push, pull, checkout, reset, or merge controls.

## Model Experience

None, as this browser-only package renders a user interface and does not add prompts, tools, messages, or provider requests.

#### KV Cache effect

None; the panel does not assemble model input.

## Known Limitations and Deferred Work

- **Point-in-time refresh** — the panel reads on open and on explicit refresh; it does not subscribe to filesystem changes.
- **Local-only repository state** — pull-request state is not queried and is shown as unavailable until an authenticated provider contract is designed.
- **Sidebar placement** — the first implementation uses the existing footer-action slot; a future dedicated conversation-header slot could move the trigger without changing the Host Remote.
