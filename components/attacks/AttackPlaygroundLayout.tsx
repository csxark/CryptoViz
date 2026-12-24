'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/footer';
import AttackPlaygroundSidebar from './AttackPlaygroundSidebar';
import { getAdjacentAttacks, getAttackByPathname, type AttackRiskLevel } from '@/lib/attacks/registry';

const RISK_BADGE_CLASS: Record<AttackRiskLevel, string> = {
  Critical: 'border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
  High: 'border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  Medium: 'border border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
};

interface AttackPlaygroundLayoutProps {
  children: React.ReactNode;
}

export default function AttackPlaygroundLayout({ children }: AttackPlaygroundLayoutProps) {
  const pathname = usePathname() ?? '';
  const activeAttack = getAttackByPathname(pathname);
  const { prev, next } = activeAttack
    ? getAdjacentAttacks(activeAttack.slug)
    : { prev: null, next: null };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#060816] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar />

      <div className="mx-auto flex w-full max-w-[1450px] flex-1 flex-col items-stretch md:flex-row md:items-start">
        <AttackPlaygroundSidebar />

        <div className="w-full min-w-0 flex-1 min-h-[calc(100vh-4rem)] md:border-l md:border-slate-200 md:dark:border-slate-800/80">
          {activeAttack && (
            <header className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#060816]/95 sm:px-6 md:sticky md:top-16 md:z-20 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    Attack Playground
                  </p>
                  <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300">
                    {activeAttack.category}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${RISK_BADGE_CLASS[activeAttack.riskLevel]}`}>
                    Risk: {activeAttack.riskLevel}
                  </span>
                </div>
                <h2 className="mt-1 truncate text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                  {activeAttack.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/attacks/"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-teal-500/40 dark:hover:bg-slate-800 sm:text-sm"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  All Simulators
                </Link>
                {prev && (
                  <Link
                    href={`/attacks/${prev.slug}/`}
                    aria-label={`Previous simulator: ${prev.title}`}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-teal-500/40 dark:hover:bg-slate-800 sm:text-sm"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Prev
                  </Link>
                )}
                {next && (
                  <Link
                    href={`/attacks/${next.slug}/`}
                    aria-label={`Next simulator: ${next.title}`}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-500/40 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-teal-500/40 dark:hover:bg-slate-800 sm:text-sm"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </header>
          )}

          {children}
        </div>
      </div>

      <Footer />
    </div>
  );
}
