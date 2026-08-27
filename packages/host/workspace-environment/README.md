# @deepseek-ai/dsh-host-workspace-environment
English | [中文](README.zh.md)

Read-only Host projection of the Git state for a registered DSH Workspace. The package exposes `workspaceEnvironment/inspect` through Typert; it resolves the durable workspace id through `ctx.workspaceRegistry`, then runs fixed-argument `git` read commands with optional Git locks disabled and credential-shaped environment variables removed.

The snapshot includes the current branch, short commit, upstream ahead/behind counts, tracked change counts, untracked file count, and the canonical workspace path. GitHub pull-request state is explicitly reported as unavailable until a separate authenticated provider is designed; this package never sends repository metadata to GitHub and never mutates a repository.

## Model Experience

None, as this Host-only package contributes a browser Remote projection and no prompt, tool, message, or provider request.

#### KV Cache effect

None; this package never assembles model input.

## Known Limitations and Deferred Work

- **Point-in-time state only** — the result is a read at request time; a client must refresh to observe later file changes.
- **Local Git only** — the package does not fetch remotes, inspect GitHub, or infer pull-request state.
- **Read-only command surface** — commit, push, pull, checkout, reset, merge, and other write operations are intentionally absent.
