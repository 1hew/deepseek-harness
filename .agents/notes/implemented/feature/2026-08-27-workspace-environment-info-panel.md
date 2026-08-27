# Agent Note: Read-only Workspace environment information panel

Status: implemented

English | [中文](2026-08-27-workspace-environment-info-panel.zh.md)

## Problem

The Web surface groups Sessions under a DSH Workspace, but it does not expose the code repository state that matters while a conversation is active: changed-line counts, the current branch, local repository status, or the source surface. Reading that information through the model's shell would make the UI depend on a model-facing tool, would expose command output to the conversation, and would not give the user a stable panel. Editing the existing DSH sidebar or installing a patched runtime package would also couple the feature to the main application update path.

## Decision

The shipped implementation is two independent packages: `@deepseek-ai/dsh-host-workspace-environment` owns a read-only `workspaceEnvironment/inspect` Remote, and `@deepseek-ai/dsh-client-ui-workspace-environment` owns the browser panel. The Host accepts a durable Workspace ID, resolves the canonical path through `ctx.workspaceRegistry`, and runs fixed-argument `git` reads with optional Git locks disabled and credential-shaped environment variables removed. The Client resolves the current Session Workspace from existing runtime projections and contributes a `sidebar.footer.action` entry, so it does not replace the sidebar, conversation, or details owner.

The panel shows the current changed-line counts, local state, branch, read-only commit/push affordance, explicit GitHub pull-request unavailability, the local Web source, and a view-all label. It reads when opened or refreshed. No Remote or UI path can commit, push, pull, checkout, reset, merge, fetch, or contact GitHub.

The feature is registered only in the Web bundle through `packages/bundle/web-app/cordis.patch.yml`. It is built in the repository's normal Host and Client aggregates and does not modify installed DSH profile modules or require a patch to the DSH `master` worktree.

## Alternatives considered

**Patch `ui-workspace` or the sidebar shell directly.** Rejected because the Git projection is a separate concern and a shell change would make future DSH updates carry unrelated repository-state behavior.

**Run `git` through the existing model-facing shell tool.** Rejected because it couples a user-visible status panel to model permissions and would route raw command output through the conversation rather than a typed Remote.

**Call GitHub from the browser or Host on every refresh.** Deferred because authentication, repository identity, and privacy policy are not defined. The current panel reports this state as unavailable instead of making an external request.

**Keep the feature outside the repository as a local profile patch.** Rejected for the shipped implementation because the DSH source already provides stable Host Remote and Client slot extension points; an in-repository package can be built and versioned independently without editing the main application owners.

## Consequences

The Web bundle gains one Host Remote package, one Client UI package, and the corresponding `api-remotes` assembly entries. The first panel is intentionally point-in-time and sidebar-anchored; a future dedicated conversation-header slot can move the trigger without changing the Remote contract. GitHub pull-request state remains unavailable until a separate authenticated provider contract is approved. Repository writes remain outside this feature by construction.

## Testing

The Git parser is covered by deterministic tests for branch, upstream, ahead/behind, line counts, staged/unstaged files, untracked files, detached HEAD, and non-repository failures. The Client component tests cover opening the panel, selecting the current Workspace, refresh, generic Remote failure handling, and unmounting during an in-flight read. Host and Client aggregate builds compile the generated Remote and browser bundle.
