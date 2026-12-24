'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ListFilter, Search, X } from 'lucide-react'

interface SidebarCipher {
  id: string
  name: string
  category: 'classical' | 'symmetric' | 'hash' | 'asymmetric'
  description?: string
  defaultKey?: string
  defaultInput?: string
  securityStatus?: 'secure' | 'legacy' | 'deprecated' | 'broken' | 'recommended' | 'experimental'
}

interface SidebarProps {
  ciphers: SidebarCipher[]
  activeCipherId?: string
}

const CATEGORY_LABELS: Record<SidebarCipher['category'], string> = {
  classical: 'Classical Ciphers',
  symmetric: 'Symmetric Ciphers',
  hash: 'Hash Functions',
  asymmetric: 'Asymmetric Ciphers',
}

const CATEGORIES: SidebarCipher['category'][] = [
  'classical',
  'symmetric',
  'hash',
  'asymmetric',
]

export default function Sidebar({ ciphers, activeCipherId }: SidebarProps) {
  const pathname = usePathname() ?? ''
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const drawerInputRef = useRef<HTMLInputElement>(null)
  const activeDesktopRef = useRef<HTMLAnchorElement>(null)
  const activeMobileRef = useRef<HTMLAnchorElement>(null)

  const activeCipher = useMemo(
    () =>
      ciphers.find(
        (cipher) =>
          activeCipherId === cipher.id ||
          pathname === `/visualizer/${cipher.id}` ||
          pathname.startsWith(`/visualizer/${cipher.id}/`),
      ),
    [ciphers, activeCipherId, pathname],
  )

  const filteredCiphers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return ciphers
    return ciphers.filter(
      (cipher) =>
        cipher.name.toLowerCase().includes(query) ||
        cipher.id.toLowerCase().includes(query) ||
        CATEGORY_LABELS[cipher.category].toLowerCase().includes(query),
    )
  }, [ciphers, searchQuery])

  const grouped = useMemo(
    () =>
      filteredCiphers.reduce(
        (acc, cipher) => {
          acc[cipher.category].push(cipher)
          return acc
        },
        {
          classical: [],
          symmetric: [],
          hash: [],
          asymmetric: [],
        } as Record<SidebarCipher['category'], SidebarCipher[]>,
      ),
    [filteredCiphers],
  )

  // Close mobile drawer when route changes
  useEffect(() => {
    setIsMobileOpen(false)
  }, [pathname])

  // Manage body scroll lock, focus, and Escape close when mobile drawer is open
  useEffect(() => {
    if (!isMobileOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    drawerInputRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileOpen(false)
        triggerRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMobileOpen])

  // Keep active cipher visible inside the open mobile drawer
  useEffect(() => {
    if (isMobileOpen && typeof activeMobileRef.current?.scrollIntoView === 'function') {
      activeMobileRef.current.scrollIntoView({ block: 'center' })
    }
  }, [isMobileOpen])

  // Keep active cipher visible in desktop sidebar when switching ciphers
  useEffect(() => {
    if (typeof activeDesktopRef.current?.scrollIntoView === 'function') {
      activeDesktopRef.current.scrollIntoView({ block: 'nearest' })
    }
  }, [activeCipher?.id])

  const renderList = (prefix: 'desktop' | 'mobile', onNavigate?: () => void) => {
    const hasMatches = filteredCiphers.length > 0

    if (!hasMatches) {
      return (
        <p className="px-2 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          No ciphers match &ldquo;{searchQuery.trim()}&rdquo;.
        </p>
      )
    }

    return (
      <div className="space-y-6">
        {CATEGORIES.map((category) => {
          const items = grouped[category]
          if (items.length === 0) return null

          const headingId = `sidebar-heading-${prefix}-${category}`

          return (
            <section key={category}>
              <h2
                id={headingId}
                className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                {CATEGORY_LABELS[category]} ({items.length})
              </h2>

              <ul className="space-y-1" aria-labelledby={headingId}>
                {items.map((cipher) => {
                  const href = `/visualizer/${cipher.id}/`
                  const isActive =
                    activeCipherId === cipher.id ||
                    pathname === `/visualizer/${cipher.id}` ||
                    pathname.startsWith(href)

                  return (
                    <li key={cipher.id} className="flex items-center gap-1">
                      <Link
                        ref={
                          isActive
                            ? prefix === 'mobile'
                              ? activeMobileRef
                              : activeDesktopRef
                            : undefined
                        }
                        href={href}
                        onClick={onNavigate}
                        aria-current={isActive ? 'page' : undefined}
                        className={`min-w-0 flex-1 rounded-md px-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 md:py-1.5 ${
                          isActive
                            ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                            : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="block truncate">{cipher.name}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    )
  }

  return (
    <>
      {/* Mobile / Small-Screen Compact Cipher Switcher Bar */}
      <div className="sticky top-16 z-30 flex w-full items-center justify-between gap-2 border-b border-zinc-200 bg-white/95 px-3 py-2 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-expanded={isMobileOpen}
          aria-controls="mobile-cipher-drawer"
          className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <span className="flex min-w-0 items-center gap-2">
            <ListFilter className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span className="truncate">
              {activeCipher ? activeCipher.name : 'Browse Ciphers'}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
            All ({ciphers.length})
          </span>
        </button>
      </div>

      {/* Mobile Slide-Over Cipher Drawer */}
      {isMobileOpen && (
        <div
          id="mobile-cipher-drawer"
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Browse ciphers"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => {
              setIsMobileOpen(false)
              triggerRef.current?.focus()
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-[min(20rem,88vw)] flex-col border-r border-zinc-200 bg-zinc-50 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                  Browse Ciphers
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {ciphers.length} interactive visualizers
                </p>
              </div>
              <button
                type="button"
                aria-label="Close cipher menu"
                onClick={() => {
                  setIsMobileOpen(false)
                  triggerRef.current?.focus()
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-zinc-200 p-3 dark:border-zinc-800">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                  aria-hidden="true"
                />
                <input
                  ref={drawerInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter ciphers..."
                  aria-label="Filter ciphers"
                  className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4">
              {renderList('mobile', () => setIsMobileOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sticky Scrollable Sidebar */}
      <aside
        className="hidden shrink-0 border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 md:sticky md:top-16 md:block md:max-h-[calc(100vh-4rem)] md:w-64 md:overflow-y-auto"
        aria-label="Cipher categories"
      >
        <div className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50/95 p-3 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter ciphers..."
              aria-label="Filter ciphers"
              className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
            />
          </div>
        </div>

        <div className="p-4">
          {renderList('desktop')}
        </div>
      </aside>
    </>
  )
}
