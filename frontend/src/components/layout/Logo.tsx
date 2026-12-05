import { useId } from 'react'
import { cn } from 'cn'

// Inlined so the logo paints with the header instead of waiting on a request.
export function Logo({ className }: { className?: string }) {
  // Unique per instance: the logo can appear more than once on a page.
  const weaveId = useId()

  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden="true"
      className={cn('h-6 w-8 shrink-0 text-primary', className)}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="88" cy="73" rx="41" ry="25" transform="rotate(32 88 73)" />
        <g clipPath={`url(#${weaveId})`}>
          <ellipse
            cx="56"
            cy="48"
            rx="43"
            ry="25"
            transform="rotate(-41 56 48)"
          />
        </g>
        <path d="M105 101c14-8 24-20 32-39" strokeWidth="2.4" />
      </g>
      <defs>
        <clipPath id={weaveId}>
          <path
            clipRule="evenodd"
            d="M0 0h160v120H0z M50 77a7 7 0 1 0 14 0 7 7 0 1 0-14 0z"
          />
        </clipPath>
      </defs>
      <g fill="currentColor">
        <path d="M129 78c-2-12 4-23 15-28-1 12-6 22-15 28Z" />
        <path d="M123 88c7-10 19-15 31-12-7 9-19 14-31 12Z" />
        <path d="M114 96c10-5 22-3 30 5-11 4-22 2-30-5Z" />
      </g>
    </svg>
  )
}
