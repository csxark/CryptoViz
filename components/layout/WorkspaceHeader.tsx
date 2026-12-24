'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CIPHER_REGISTRY } from '../../lib/cipher/registry'

interface WorkspaceHeaderProps {
  activeCipherId?: string
}

export default function WorkspaceHeader({ activeCipherId }: WorkspaceHeaderProps) {
  const pathname = usePathname()
  
  const cipher = activeCipherId 
    ? CIPHER_REGISTRY.find(c => c.id === activeCipherId)
    : undefined

  // Compute links with query parameters if a cipher is active
  const compareHref = activeCipherId ? `/compare?left=${activeCipherId}` : '/compare'
  const benchmarkHref = activeCipherId ? `/benchmark?algorithms=${activeCipherId}` : '/benchmark'
  const challengeHref = activeCipherId ? `/challenge?cipher=${activeCipherId}` : '/challenge'

  return (
    <header className="flex flex-col justify-between gap-3 border-b border-zinc-200 bg-white/95 px-3 py-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 sm:px-4 sm:py-4 md:sticky md:top-16 md:z-20 lg:flex-row lg:items-center">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400 sm:text-sm">
          Workspace
        </p>
        <h2 className="truncate text-lg font-bold text-zinc-900 dark:text-white sm:text-xl">
          {cipher ? cipher.name : 'Crypto Workspace'}
        </h2>
      </div>
      
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={compareHref}
          className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
            pathname?.startsWith('/compare')
              ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900/50'
              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800'
          }`}
        >
          Compare Algorithms
        </Link>
        <Link
          href={benchmarkHref}
          className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
            pathname?.startsWith('/benchmark')
              ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900/50'
              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800'
          }`}
        >
          Benchmark Performance
        </Link>
        <Link
          href={challengeHref}
          className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
            pathname?.startsWith('/challenge')
              ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900/50'
              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800'
          }`}
        >
          Start Challenge
        </Link>
      </div>
    </header>
  )
}
