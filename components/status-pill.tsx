import { Badge } from '@/components/ui/badge'

export function StatusPill({ status, className }: { status: 'active' | 'completed'; className?: string }) {
  return (
    <Badge variant={status === 'active' ? 'secondary' : 'outline'} className={className}>
      {status === 'active' && <span aria-hidden="true" className="size-1.5 rounded-full bg-win" />}
      {status === 'active' ? 'Active' : 'Completed'}
    </Badge>
  )
}
