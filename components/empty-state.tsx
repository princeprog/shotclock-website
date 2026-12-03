import type { ReactNode } from 'react'

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty-state px-6 py-12">
      <h2 className="section-title">{title}</h2>
      {children && <div className="mt-2 max-w-md text-muted-foreground">{children}</div>}
    </div>
  )
}
