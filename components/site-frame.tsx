'use client'
import {usePathname} from 'next/navigation'
import type { ReactNode } from 'react'

export function SiteFrame({header,footer,children}:{header:ReactNode;footer:ReactNode;children:ReactNode}){
  const venue=usePathname().startsWith('/scoreboard/')
  if(venue)return children
  return <>{header}<div id="content" className="flex-1">{children}</div>{footer}</>
}
