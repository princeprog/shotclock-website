import Link from 'next/link'
import type { ReactNode } from 'react'

// Page-level section heading on the grey ground (directory and team page).
export function SectionHeading({ title, href, linkLabel, children, id }: { title: string; href?: string; linkLabel?: string; children?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <h2 id={id} className="section-title">{title}</h2>
      {children}
      {href && <Link href={href} className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-ink hover:underline">{linkLabel}</Link>}
    </div>
  )
}
