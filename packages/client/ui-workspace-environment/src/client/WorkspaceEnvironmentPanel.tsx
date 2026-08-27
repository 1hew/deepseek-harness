import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { WorkspaceEnvironmentSnapshot } from '@deepseek-ai/dsh-api-remotes/client'
import {
  IconBranchOutline16,
  IconChevronDownOutline14,
  IconLinkOutline16,
  IconPlusOutline16,
  Tooltip,
  useDismissOnOutsidePointer,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { SessionId, WorkspaceId, WorkspaceView } from '@deepseek-ai/dsh-client-runtime/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { EnvironmentChangesIcon, EnvironmentCloudUploadIcon, EnvironmentGithubIcon, EnvironmentLocalIcon } from './EnvironmentIcons.tsx'
import css from './WorkspaceEnvironmentPanel.module.css'

/** Remote read function injected by the browser plugin. */
export interface WorkspaceEnvironmentPanelInjected {
  /** Read the selected workspace's current Git state. */
  inspect: (workspaceId: string) => Promise<WorkspaceEnvironmentSnapshot>
}

/** Full props composed by the sidebar footer-action slot. */
export type WorkspaceEnvironmentPanelProps =
  PropsRuntime<'sidebar.footer.action'>
  & InjectFace<WorkspaceEnvironmentPanelInjected>
  & PropsLocale<'workspace.environment'>

type ViewState =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly snapshot: WorkspaceEnvironmentSnapshot }
  | { readonly status: 'error' }

interface Anchor {
  readonly left: number
  readonly bottom: number
}

/** Match a session's current directory to the canonical Workspace path. */
function samePath(left: string | undefined, right: string): boolean {
  if (left === undefined) return false
  const normalize = (value: string) => value.replace(/[\\/]+$/, '').toLocaleLowerCase()
  return normalize(left) === normalize(right)
}

/** Resolve the Workspace attached to the current Session, then recent fallback. */
function selectWorkspace(
  items: readonly WorkspaceView[],
  recentWorkspaceId: WorkspaceId | undefined,
  currentSessionId: SessionId | undefined,
  currentCwd: string | undefined,
): WorkspaceView | undefined {
  const bySession = currentSessionId === undefined
    ? undefined
    : items.find(item => item.sessionIds.includes(currentSessionId))
  return bySession
    ?? items.find(item => samePath(currentCwd, item.path))
    ?? items.find(item => item.workspaceId === recentWorkspaceId)
    ?? items[0]
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value)
}

function StatusRow({ icon, label, value, tone, suffix }: {
  icon: ReactNode
  label: string
  value?: ReactNode
  tone?: 'positive' | 'negative' | 'muted'
  suffix?: ReactNode
}): ReactNode {
  return (
    <div className={css.row}>
      <span className={css.rowIcon} aria-hidden="true">{icon}</span>
      <span className={css.rowLabel}>{label}</span>
      {value == null ? null : <span className={tone === undefined ? css.rowValue : `${css.rowValue} ${css[tone]}`}>{value}</span>}
      {suffix === undefined ? null : <span className={css.rowSuffix} aria-hidden="true">{suffix}</span>}
    </div>
  )
}

/** Render the current Workspace Git state in a fixed panel beside the sidebar. */
export function WorkspaceEnvironmentPanel({
  wide,
  useSessions,
  useWorkspaces,
  inspect,
  t,
}: WorkspaceEnvironmentPanelProps): ReactNode {
  const currentSessionId = useSessions(state => state.current)
  const currentCwd = useSessions(state => state.current === undefined ? undefined : state.byId[state.current]?.cwd)
  const workspaceItems = useWorkspaces(state => state.items)
  const recentWorkspaceId = useWorkspaces(state => state.recentWorkspaceId)
  const workspace = selectWorkspace(workspaceItems, recentWorkspaceId, currentSessionId, currentCwd)
  const [open, setOpen] = useState(false)
  const [refreshToken, setRefreshToken] = useState(0)
  const [view, setView] = useState<ViewState>({ status: 'idle' })
  const rootRef = useRef<HTMLDivElement>(null)
  const [anchor, setAnchor] = useState<Anchor>()

  useLayoutEffect(() => {
    if (!open) return
    const place = (): void => {
      const rect = rootRef.current?.getBoundingClientRect()
      if (rect !== undefined) {
        setAnchor({ left: rect.left, bottom: window.innerHeight - rect.top + 8 })
      }
    }
    place()
    window.addEventListener('resize', place)
    return () => { window.removeEventListener('resize', place) }
  }, [open])

  useDismissOnOutsidePointer(rootRef, open, setOpen)

  useEffect(() => {
    if (!open) return
    if (workspace === undefined) {
      setView({ status: 'idle' })
      return
    }
    let current = true
    setView({ status: 'loading' })
    void inspect(workspace.workspaceId).then(
      (snapshot) => { if (current) setView({ status: 'ready', snapshot }) },
      () => { if (current) setView({ status: 'error' }) },
    )
    return () => { current = false }
  }, [inspect, open, refreshToken, workspace?.workspaceId])

  const snapshot = view.status === 'ready' ? view.snapshot : undefined
  const refresh = (): void => { setRefreshToken(value => value + 1) }

  return (
    <div ref={rootRef} className={css.root} data-environment-open={open || undefined}>
      <Tooltip label={t('button')} side="right" delayMs={500}>
        <button
          type="button"
          className={css.trigger}
          aria-label={t('button')}
          aria-expanded={open}
          onClick={() => { setOpen(value => !value) }}
        >
          <IconBranchOutline16 size={wide ? 16 : 18} />
          {wide && <span className={css.triggerLabel}>{t('button')}</span>}
        </button>
      </Tooltip>

      {open && anchor !== undefined && (
        <aside
          className={css.panel}
          role="dialog"
          aria-label={t('title')}
          style={{ left: anchor.left, bottom: anchor.bottom }}
        >
          <header className={css.header}>
            <h2>{t('title')}</h2>
            <div className={css.headerActions}>
              <button type="button" className={css.iconButton} aria-label={t('refresh')} onClick={refresh}>
                <IconPlusOutline16 size={16} />
              </button>
            </div>
          </header>
          <div className={css.body} aria-busy={view.status === 'loading'}>
            {workspace === undefined ? <p className={css.status}>{t('empty')}</p> : null}
            {view.status === 'loading' ? <p className={css.status}>{t('loading')}</p> : null}
            {view.status === 'error' ? <p className={css.failure} role="alert">{t('unavailable')}</p> : null}
            {snapshot !== undefined ? (
              <>
                {snapshot.status === 'ready' ? (
                  <>
                    <section className={css.section} aria-label={t('changes')}>
                      <StatusRow
                        icon={<EnvironmentChangesIcon size={20} />}
                        label={t('changes')}
                        value={<><strong className={css.positive}>+{formatNumber(snapshot.additions)}</strong>{' '}<strong className={css.negative}>-{formatNumber(snapshot.deletions)}</strong></>}
                      />
                      <StatusRow
                        icon={<EnvironmentLocalIcon size={20} />}
                        label={t('local')}
                        value={null}
                        suffix={<IconChevronDownOutline14 size={14} />}
                      />
                      <StatusRow
                        icon={<IconBranchOutline16 size={16} />}
                        label={snapshot.branch ?? t('none')}
                        value={null}
                        suffix={<IconChevronDownOutline14 size={14} />}
                      />
                      <StatusRow
                        icon={<EnvironmentCloudUploadIcon size={20} />}
                        label={t('commitOrPush')}
                        value={null}
                        tone="muted"
                      />
                      <StatusRow
                        icon={<EnvironmentGithubIcon size={20} />}
                        label={t('pullRequestUnavailable')}
                        value={null}
                        tone="muted"
                      />
                    </section>
                    <section className={css.section} aria-label={t('source')}>
                      <div className={css.sectionHeading}>
                        <span>{t('source')}</span>
                        <IconPlusOutline16 size={16} />
                      </div>
                      <p className={css.path}>{typeof window === 'undefined' ? t('local') : window.location.host || t('local')}</p>
                      <div className={css.viewAll}>
                        <IconLinkOutline16 size={16} />
                        <span>{t('viewAll')}</span>
                      </div>
                    </section>
                  </>
                ) : (
                  <p className={css.status}>{snapshot.status === 'not-repository' ? t('notRepository') : t('gitUnavailable')}</p>
                )}
              </>
            ) : null}
          </div>
        </aside>
      )}
    </div>
  )
}
