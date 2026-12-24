'use client'

import React, { useMemo } from 'react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import WorkspaceHeader from './WorkspaceHeader'
import { CIPHER_REGISTRY } from '../../lib/cipher/registry'

interface WorkspaceLayoutProps {
  children: React.ReactNode
  activeCipherId?: string
}

export default function WorkspaceLayout({ children, activeCipherId }: WorkspaceLayoutProps) {
  const sidebarCiphers = useMemo(
    () =>
      CIPHER_REGISTRY.map(({ id, name, category }) => ({
        id,
        name,
        category,
      })),
    [],
  )

  return (
    <div className="min-h-screen bg-zinc-50 font-sans transition-colors duration-300 dark:bg-zinc-950">
      <Navbar />

      <div className="mx-auto flex max-w-[1450px] flex-col items-stretch md:flex-row md:items-start">
        <Sidebar ciphers={sidebarCiphers} activeCipherId={activeCipherId} />

        <div className="w-full min-w-0 flex-1 bg-white dark:bg-zinc-900/10 md:border-x md:border-zinc-200 md:dark:border-zinc-800 min-h-[calc(100vh-4rem)]">
          <WorkspaceHeader activeCipherId={activeCipherId} />
          {children}
        </div>
      </div>
    </div>
  )
}
