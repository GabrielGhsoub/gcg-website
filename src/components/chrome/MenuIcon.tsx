/**
 * Three bars that fold into a cross. On the menu button the fold follows `aria-expanded`; with
 * `closing` the icon is the cross, folding in from the bars as the menu arrives (chrome.css).
 */
export function MenuIcon({ closing }: { closing?: boolean }) {
  return (
    <svg
      className="menu-icon"
      data-closing={closing ? '' : undefined}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <line className="menu-icon-top" x1="4" y1="6" x2="20" y2="6" />
      <line className="menu-icon-middle" x1="4" y1="12" x2="20" y2="12" />
      <line className="menu-icon-bottom" x1="4" y1="18" x2="20" y2="18" />
    </svg>
  )
}
