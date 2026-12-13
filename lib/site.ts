// Public, non-secret settings. Fall back to local development addresses.
export const siteUrl = (process.env.SITE_URL || 'http://localhost:3102').replace(/\/$/, '')

function organizerOrigin(value: string | undefined) {
  if (!value || !URL.canParse(value)) return
  const url = new URL(value)
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return
  if (/(^|[.-])(?:super-?)?admin([.-]|$)/i.test(url.hostname)) return
  return url.origin
}

export function organizerLinks(env: Record<string, string | undefined>) {
  // ADMIN_APP_URL used to name the organizer app on the public site.
  const origin = organizerOrigin(env.ORGANIZER_APP_URL?.trim() || env.ADMIN_APP_URL?.trim()) ?? 'http://localhost:3100'
  const email = env.ACCESS_REQUEST_EMAIL?.trim()
  // Accept a single mailbox, never mailto headers or additional recipients.
  const accessLink = email && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email)
    ? { label: 'Request access', href: `mailto:${email}` }
    : { label: 'Invitation info', href: '/#organizer-access' }

  return { loginUrl: `${origin}/login`, accessLink }
}

export const { loginUrl, accessLink } = organizerLinks(process.env)
