import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function BaseIcon({ size = 20, children, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}>
      {children}
    </svg>
  )
}

/** Rounded change badge used by the Codex-like environment summary. */
export function EnvironmentChangesIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="2.5" y="2.5" width="15" height="15" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.5 10h7M10 6.5v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </BaseIcon>
  )
}

/** Laptop outline used for the local environment row. */
export function EnvironmentLocalIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="3" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.5 15h15M6.5 15l.8-2h5.4l.8 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  )
}

/** Cloud-upload outline used for the deliberately read-only commit row. */
export function EnvironmentCloudUploadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6.5 15.5h7.2a3.3 3.3 0 0 0 .5-6.56A4.7 4.7 0 0 0 5.1 7.7 3.9 3.9 0 0 0 6.5 15.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 14V8.8M7.9 10.9 10 8.8l2.1 2.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </BaseIcon>
  )
}

/** GitHub mark used for the unavailable pull-request provider row. */
export function EnvironmentGithubIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path fill="currentColor" d="M10 2a7.5 7.5 0 0 0-2.37 14.62c.38.07.52-.17.52-.37v-1.31c-2.12.46-2.57-1.02-2.57-1.02-.35-.9-.87-1.14-.87-1.14-.71-.49.05-.48.05-.48.78.06 1.2.8 1.2.8.7 1.2 1.84.86 2.29.66.07-.51.27-.86.5-1.06-1.7-.19-3.48-.85-3.48-3.77 0-.83.3-1.5.8-2.03-.08-.2-.35-1.02.08-2.12 0 0 .65-.21 2.14.8a7.4 7.4 0 0 1 3.9 0c1.49-1.01 2.14-.8 2.14-.8.43 1.1.16 1.92.08 2.12.5.53.8 1.2.8 2.03 0 2.93-1.78 3.58-3.48 3.77.27.23.52.68.52 1.37v2.03c0 .2.14.44.52.37A7.5 7.5 0 0 0 10 2Z" />
    </BaseIcon>
  )
}
