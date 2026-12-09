import { useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * How many times the visitor has moved to another page of the site since it loaded: 0 on the
 * page that came as HTML, so nothing that is already painted gets animated a second time.
 */
export function usePageChanges(): number {
  const { pathname } = useLocation()
  const [seen, setSeen] = useState({ pathname, changes: 0 })
  if (seen.pathname !== pathname) setSeen({ pathname, changes: seen.changes + 1 })
  return seen.changes
}
