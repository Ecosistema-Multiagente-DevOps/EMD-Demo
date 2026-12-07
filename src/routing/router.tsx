import { createContext, useContext, useEffect, useState, useCallback, type AnchorHTMLAttributes, type ReactNode } from 'react'

interface Ctx { path: string; search: string; navigate: (to: string, replace?: boolean) => void }
const RouterCtx = createContext<Ctx>({ path: '/', search: '', navigate: () => {} })

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState({ path: clean(window.location.pathname), search: window.location.search })
  useEffect(() => {
    const on = () => setLoc({ path: clean(window.location.pathname), search: window.location.search })
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  const navigate = useCallback((to: string, replace = false) => {
    if (replace) window.history.replaceState({}, '', to)
    else window.history.pushState({}, '', to)
    const u = new URL(to, window.location.origin)
    setLoc({ path: clean(u.pathname), search: u.search })
    window.scrollTo({ top: 0 })
  }, [])
  return <RouterCtx.Provider value={{ ...loc, navigate }}>{children}</RouterCtx.Provider>
}

export const useRouter = () => useContext(RouterCtx)

export function Link({ to, onClick, children, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate, path } = useRouter()
  const active = clean(to.split('?')[0]) === path
  return (
    <a
      href={to}
      aria-current={active ? 'page' : undefined}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || rest.target === '_blank') return
        e.preventDefault()
        navigate(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

/** SEO: title, description, canonical, Open Graph y robots por página. */
export function usePageMeta(title: string, description: string, noindex = false) {
  useEffect(() => {
    document.title = `${title} · EMA DevOps`
    const set = (sel: string, attr: string, key: string, val: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(sel)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', val)
    }
    set('meta[name="description"]', 'name', 'description', description)
    set('meta[property="og:title"]', 'property', 'og:title', `${title} · EMA DevOps`)
    set('meta[property="og:description"]', 'property', 'og:description', description)
    set('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow')
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = window.location.origin + window.location.pathname
  }, [title, description, noindex])
}
