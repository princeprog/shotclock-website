import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ShotclockLogo } from './shotclock-logo'
import { loginUrl, signupUrl } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="site-end">
      <div className="wrap foot-inner">
        <ShotclockLogo />
        <nav aria-label="Footer">
          <Link href="/leagues">League directory</Link>
          <Link href="/#faq">FAQ</Link>
          <a href={loginUrl}>Organizer login</a>
          <a href={signupUrl}>
            Sign up <ArrowUpRight size={14} />
          </a>
        </nav>
      </div>
    </footer>
  )
}
