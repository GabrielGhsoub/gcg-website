import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BASE } from '../site'

interface SmartLinkProps {
  /** A site address from url(), a #section, a mailto: or tel: link, or a full web address. */
  href: string
  className?: string
  children: ReactNode
  onClick?: () => void
  'aria-current'?: 'page'
  'aria-label'?: string
}

/**
 * One link component for every kind of address. Pages of this site change without a reload,
 * other websites open in a new tab, everything else is a plain link.
 */
export function SmartLink({ href, children, ...rest }: SmartLinkProps) {
  if (href.startsWith(BASE)) {
    return (
      <Link to={`/${href.slice(BASE.length)}`} {...rest}>
        {children}
      </Link>
    )
  }

  // A #section on the same page: glide to it instead of jumping.
  if (href.startsWith('#')) {
    const glide = (event: MouseEvent<HTMLAnchorElement>) => {
      const target = document.getElementById(href.slice(1))
      if (!target) return
      event.preventDefault()
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      // Keyboard users carry on from the section they asked for, not from the link.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
      window.history.replaceState(window.history.state, '', href)
    }
    return (
      <a href={href} {...rest} onClick={glide}>
        {children}
      </a>
    )
  }

  if (/^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  }

  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}
