import Link from 'next/link'
import { MobileMenu } from './mobile-menu'
import { ShotclockLogo } from './shotclock-logo'
import { Button } from './ui/button'
import { accessLink, loginUrl } from '@/lib/site'

const links = [
  { href: '/leagues', label: 'Leagues' },
  { href: '/#how-it-works', label: 'For organizers' },
  { href: '/#faq', label: 'FAQ' },
]

export function SiteHeader() {
  return (
    <header className="mast">
      <div className="wrap mast-inner">
        <ShotclockLogo />
        <nav aria-label="Main" className="mast-nav">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mast-actions">
          <Button asChild variant="ghost" className="login">
            <a href={loginUrl}>Log in</a>
          </Button>
          <Button asChild>
            <a href={accessLink.href}>{accessLink.label}</a>
          </Button>
          <MobileMenu links={links} loginUrl={loginUrl} />
        </div>
      </div>
    </header>
  )
}
