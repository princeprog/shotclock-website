import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ShotclockLogo } from './shotclock-logo'
import { accessLink, loginUrl } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="site-end">
      <div className="wrap foot-inner">
        <ShotclockLogo />
        <nav aria-label="Footer">
          <Link href="/leagues">League directory</Link>
          <Link href="/#faq">FAQ</Link>
          <a href={loginUrl}>Organizer login</a>
          <a href={accessLink.href}>
            {accessLink.label} <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </nav>
      </div>
    </footer>
  )
}
