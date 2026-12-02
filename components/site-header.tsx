import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { MobileMenu } from './mobile-menu'
import { ShotclockLogo } from './shotclock-logo'
import { loginUrl, signupUrl } from '@/lib/site'

export const siteLinks = [
  { href: '/leagues', label: 'League directory' },
  { href: '/#how-it-works', label: 'For organizers' },
  { href: '/#for-families', label: 'For fans' },
]

export function SiteHeader() {
  return <header className="mast"><div className="wrap mast-inner">
    <ShotclockLogo />
    <nav aria-label="Main" className="mast-nav">{siteLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>
    <div className="mast-actions"><a className="login" href={loginUrl}>Log in</a><a className="button primary compact" href={signupUrl}>Sign up <ArrowUpRight size={16} /></a>
      <MobileMenu links={siteLinks} loginUrl={loginUrl} /></div>
  </div></header>
}
