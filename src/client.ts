/* The only script the browser runs: colour theme, phone menu, and the scroll reveal. */

const root = document.documentElement

function initTheme() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]')
  const label = toggle?.querySelector<HTMLElement>('[data-theme-label]')
  if (!toggle || !label) return

  const describe = () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    label.textContent = `Switch to ${next} mode`
  }

  describe()
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try {
      localStorage.setItem('gcg-theme', next)
    } catch {
      // Storage can be blocked; the choice then lasts for this page only.
    }
    describe()
  })
}

function initMenu() {
  const menu = document.querySelector<HTMLDialogElement>('#site-menu')
  const open = document.querySelector<HTMLButtonElement>('[data-menu-open]')
  const close = menu?.querySelector<HTMLButtonElement>('[data-menu-close]')
  if (!menu || !open || !close) return

  open.addEventListener('click', () => {
    menu.showModal()
    open.setAttribute('aria-expanded', 'true')
  })
  close.addEventListener('click', () => menu.close())
  menu.addEventListener('close', () => open.setAttribute('aria-expanded', 'false'))

  // Leaving phone width with the menu open would strand it over the desktop layout.
  window.matchMedia('(min-width: 64rem)').addEventListener('change', (event) => {
    if (event.matches && menu.open) menu.close()
  })
}

function initReveal() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || !('IntersectionObserver' in window)) return

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('reveal-in')
        entry.target.classList.remove('reveal-pending')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )

  // Only what is still below the screen is hidden, so nothing visible ever flickers.
  for (const element of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.classList.add('reveal-pending')
      observer.observe(element)
    }
  }
}

initTheme()
initMenu()
initReveal()
