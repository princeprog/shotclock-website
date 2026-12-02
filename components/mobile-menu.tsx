'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { MenuIcon, XIcon } from 'lucide-react'

export function MobileMenu({ links, loginUrl }: { links: { href: string; label: string }[]; loginUrl: string }) {
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const element = menu.current
    if (!element) return
    function dismiss(event: PointerEvent) {
      if (element?.open && event.target instanceof Node && !element.contains(event.target)) element.open = false
    }
    function escape(event: KeyboardEvent) {
      if (element?.open && event.key === 'Escape') {
        element.open = false
        element.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  return (
    <details ref={menu} className="group relative lg:hidden">
      <summary className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-sm text-ink hover:bg-wash [&::-webkit-details-marker]:hidden">
        <span className="sr-only">Menu</span>
        <MenuIcon aria-hidden="true" className="size-5 group-open:hidden" />
        <XIcon aria-hidden="true" className="hidden size-5 group-open:block" />
      </summary>
      <nav aria-label="Mobile" onClick={() => { if (menu.current) menu.current.open = false }}
        className="menu-panel absolute top-12 right-0 z-40 w-60 border border-line-strong bg-surface p-2 shadow-lg">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="flex min-h-11 items-center px-3 font-semibold text-ink hover:bg-wash">{link.label}</Link>
        ))}
        <a href={loginUrl} className="flex min-h-11 items-center border-t border-line px-3 font-semibold text-ink hover:bg-wash sm:hidden">Log in</a>
      </nav>
    </details>
  )
}
