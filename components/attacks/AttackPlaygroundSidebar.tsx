'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, ListFilter, Search, ShieldAlert, X } from 'lucide-react';
import {
  ATTACK_CATEGORIES,
  ATTACK_COLLECTION,
  getAttackByPathname,
  type AttackCategory,
  type AttackDemoItem,
  type AttackRiskLevel,
} from '@/lib/attacks/registry';

const RISK_DOT_CLASS: Record<AttackRiskLevel, string> = {
  Critical: 'bg-red-500',
  High: 'bg-amber-500',
  Medium: 'bg-sky-500',
};

export default function AttackPlaygroundSidebar() {
  const pathname = usePathname() ?? '';
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerInputRef = useRef<HTMLInputElement>(null);
  const activeDesktopRef = useRef<HTMLAnchorElement>(null);
  const activeMobileRef = useRef<HTMLAnchorElement>(null);

  const activeAttack = useMemo(() => getAttackByPathname(pathname), [pathname]);
  const isOverviewActive = pathname === '/attacks' || pathname === '/attacks/';

  const filteredAttacks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return ATTACK_COLLECTION;
    return ATTACK_COLLECTION.filter(
      (attack) =>
        attack.title.toLowerCase().includes(query) ||
        attack.slug.toLowerCase().includes(query) ||
        attack.category.toLowerCase().includes(query) ||
        attack.tags.some((tag) => tag.toLowerCase().includes(query)),
    );
  }, [searchQuery]);

  const grouped = useMemo(
    () =>
      filteredAttacks.reduce(
        (acc, attack) => {
          acc[attack.category].push(attack);
          return acc;
        },
        {
          'Brute-Force': [],
          Cryptanalysis: [],
          Protocol: [],
          'Side-Channel': [],
        } as Record<AttackCategory, AttackDemoItem[]>,
      ),
    [filteredAttacks],
  );

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen]);

  useEffect(() => {
    if (isMobileOpen && typeof activeMobileRef.current?.scrollIntoView === 'function') {
      activeMobileRef.current.scrollIntoView({ block: 'center' });
    }
  }, [isMobileOpen]);

  useEffect(() => {
    if (typeof activeDesktopRef.current?.scrollIntoView === 'function') {
      activeDesktopRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [activeAttack?.slug]);

  const renderList = (prefix: 'desktop' | 'mobile', onNavigate?: () => void) => (
    <div className="space-y-5">
      <Link
        href="/attacks/"
        onClick={onNavigate}
        aria-current={isOverviewActive ? 'page' : undefined}
        className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
          isOverviewActive
            ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900/80 dark:hover:text-white'
        }`}
      >
        <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>All Attack Simulators ({ATTACK_COLLECTION.length})</span>
      </Link>

      {filteredAttacks.length === 0 ? (
        <p className="px-2 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          No simulators match &ldquo;{searchQuery.trim()}&rdquo;.
        </p>
      ) : (
        ATTACK_CATEGORIES.map((category) => {
          const items = grouped[category];
          if (items.length === 0) return null;
          const headingId = `attack-sidebar-${prefix}-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

          return (
            <section key={category}>
              <h2
                id={headingId}
                className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {category} ({items.length})
              </h2>

              <ul className="space-y-1" aria-labelledby={headingId}>
                {items.map((attack) => {
                  const href = `/attacks/${attack.slug}/`;
                  const isActive = activeAttack?.slug === attack.slug;

                  return (
                    <li key={attack.id}>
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
                        className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 md:py-1.5 ${
                          isActive
                            ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900/80 dark:hover:text-white'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${RISK_DOT_CLASS[attack.riskLevel]}`}
                          title={`Risk: ${attack.riskLevel}`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 truncate">{attack.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );

  return (
    <>
      {/* Mobile compact switcher bar */}
      <div className="sticky top-16 z-30 flex w-full items-center gap-2 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#060816]/95 md:hidden">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsMobileOpen(true)}
          aria-expanded={isMobileOpen}
          aria-controls="mobile-attack-drawer"
          className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <span className="flex min-w-0 items-center gap-2">
            <ListFilter className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span className="truncate">
              {activeAttack ? activeAttack.title : 'Attack Playground'}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
            All ({ATTACK_COLLECTION.length})
          </span>
        </button>
      </div>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div
          id="mobile-attack-drawer"
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Browse attack simulators"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => {
              setIsMobileOpen(false);
              triggerRef.current?.focus();
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-[min(21rem,88vw)] flex-col border-r border-slate-200 bg-slate-50 shadow-2xl dark:border-slate-800/80 dark:bg-[#080c1c]">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Attack Simulators
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ATTACK_COLLECTION.length} interactive labs
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close attack simulator menu"
                onClick={() => {
                  setIsMobileOpen(false);
                  triggerRef.current?.focus();
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-slate-200 p-3 dark:border-slate-800/80">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  ref={drawerInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter simulators..."
                  aria-label="Filter attack simulators"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4">
              {renderList('mobile', () => setIsMobileOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Desktop sticky scrollable sidebar */}
      <aside
        className="hidden shrink-0 border-r border-slate-200 bg-slate-50/80 dark:border-slate-800/80 dark:bg-[#080c1c] md:sticky md:top-16 md:block md:max-h-[calc(100vh-4rem)] md:w-72 md:overflow-y-auto"
        aria-label="Attack simulator categories"
      >
        <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 p-3 backdrop-blur-sm dark:border-slate-800/80 dark:bg-[#080c1c]/95">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter simulators..."
              aria-label="Filter attack simulators"
              className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="p-4">{renderList('desktop')}</div>
      </aside>
    </>
  );
}
