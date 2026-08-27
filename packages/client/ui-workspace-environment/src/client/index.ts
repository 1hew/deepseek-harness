/** Read-only current-workspace Git environment information UI. */

import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { WorkspaceEnvironmentPanel } from './WorkspaceEnvironmentPanel.tsx'
import type { WorkspaceEnvironmentPanelInjected } from './WorkspaceEnvironmentPanel.tsx'
import { en, zh, type WorkspaceEnvironmentLocaleKey } from './locales.ts'

export type { WorkspaceEnvironmentPanelInjected, WorkspaceEnvironmentPanelProps } from './WorkspaceEnvironmentPanel.tsx'
export type { WorkspaceEnvironmentLocaleKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Current workspace Git environment information copy. */
    'workspace.environment': WorkspaceEnvironmentLocaleKey
  }
}

/** Dictionary namespace owned by this plugin. */
export const NS = 'workspace.environment'

/** Services required by the read-only environment panel. */
export const inject = ['slots', 'locale', 'remote', 'remote.workspaceEnvironment']

/** Register the panel as a sidebar footer action without replacing DSH surfaces. */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-workspace-environment: dictionaries')
  const inspect: WorkspaceEnvironmentPanelInjected['inspect'] = async (workspaceId) => {
    const result = await ctx.remote.workspaceEnvironment.inspect({ workspaceId })
    if (!result.ok) throw new Error(`${result.error.code}: ${result.error.message}`)
    return result.value
  }
  ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
    name: 'sidebar.footer.action',
    id: 'workspace-environment',
    locale: NS,
    inject: (): WorkspaceEnvironmentPanelInjected => ({ inspect }),
  }, WorkspaceEnvironmentPanel))
}
