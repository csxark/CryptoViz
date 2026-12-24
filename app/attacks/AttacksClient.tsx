'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Activity,
  ArrowRight,
  Bug,
  Cpu,
  LayoutGrid,
  Search,
  ShieldAlert,
} from 'lucide-react';
import PracticePageTemplate from '@/components/layout/PracticePageTemplate';
import {
  ATTACK_CATEGORIES,
  ATTACK_COLLECTION,
  type AttackDemoItem,
  type AttackRiskLevel,
} from '@/lib/attacks/registry';

const AutomatedCryptanalysisWorkbench = dynamic(
  () =>
    import('@/components/attacks/AutomatedCryptanalysisWorkbench').then(
      (mod) => mod.AutomatedCryptanalysisWorkbench,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        Loading Automated Cryptanalysis Solver…
      </div>
    ),
  },
);

const SideChannelWaveformLab = dynamic(
  () => import('@/components/attacks/SideChannelWaveformLab'),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        Loading Side-Channel Waveform Lab…
      </div>
    ),
  },
);

const RISK_BADGE_CLASS: Record<AttackRiskLevel, string> = {
  Critical: 'border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400',
  High: 'border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  Medium: 'border border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
};

export { ATTACK_COLLECTION };
export type { AttackDemoItem };

type PlaygroundTab = 'catalog' | 'side-channel-lab' | 'automated-workbench';

export default function AttackCollectionPage() {
  const [activeTab, setActiveTab] = useState<PlaygroundTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredAttacks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ATTACK_COLLECTION.filter((attack) => {
      if (selectedCategory !== 'All' && attack.category !== selectedCategory) return false;
      if (query) {
        return (
          attack.title.toLowerCase().includes(query) ||
          attack.summary.toLowerCase().includes(query) ||
          attack.category.toLowerCase().includes(query) ||
          attack.tags.some((t) => t.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: ATTACK_COLLECTION.length };
    for (const cat of ATTACK_CATEGORIES) {
      counts[cat] = ATTACK_COLLECTION.filter((a) => a.category === cat).length;
    }
    return counts;
  }, []);

  return (
    <PracticePageTemplate
      title="Attack Simulator Collection"
      description="Explore interactive, safe simulations of real-world cryptographic attacks including automated hill-climbing solvers, brute-force search, and side-channels."
      eyebrow="SAFE EDUCATIONAL SIMULATORS"
      breadcrumbs={[
        { label: 'Practice' },
        { label: 'Attack Simulators' },
      ]}
      hideHeader
    >
      {/* Compact Hero Section */}
      <section
        aria-labelledby="attack-hero-title"
        className="relative overflow-hidden rounded-3xl border border-teal-500/25 bg-gradient-to-br from-teal-500/10 via-sky-500/5 to-transparent p-6 sm:p-8 backdrop-blur-2xl"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-bold text-teal-700 dark:text-teal-400">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              SAFE EDUCATIONAL SIMULATORS
            </div>
            <h1
              id="attack-hero-title"
              className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white"
            >
              Attack Simulator <span className="text-teal-600 dark:text-teal-400">Collection</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Launch any of {ATTACK_COLLECTION.length} interactive attack labs from the playground sidebar, filter by category, or switch straight into a featured workbench below.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('side-channel-lab')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Side-Channel Lab
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('automated-workbench')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-500/30 bg-teal-500/10 px-3.5 py-2 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-500/20 dark:text-teal-300"
            >
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              Automated Solver
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Playground View Switcher */}
      <div
        role="tablist"
        aria-label="Attack playground views"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800/80"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'catalog'}
          onClick={() => setActiveTab('catalog')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'catalog'
              ? 'bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-slate-950'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          All Simulators ({ATTACK_COLLECTION.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'side-channel-lab'}
          onClick={() => setActiveTab('side-channel-lab')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'side-channel-lab'
              ? 'bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-slate-950'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          Side-Channel Waveform Lab
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'automated-workbench'}
          onClick={() => setActiveTab('automated-workbench')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            activeTab === 'automated-workbench'
              ? 'bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-slate-950'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Cpu className="h-4 w-4" aria-hidden="true" />
          Automated Cryptanalysis Solver
        </button>
      </div>

      {activeTab === 'catalog' && (
        <div role="tabpanel" aria-label="All Simulators" className="space-y-6">
          {/* Search & Category Filter */}
          <section aria-label="Attack simulator filters" className="space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Search attack simulations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search attack simulations"
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['All', ...ATTACK_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      selectedCategory === cat
                        ? 'bg-teal-600 text-white shadow-md dark:bg-teal-500 dark:text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat} ({categoryCounts[cat] ?? 0})
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Grid of Attack Simulators */}
          {filteredAttacks.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredAttacks.map((attack) => (
                <article
                  key={attack.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/70 p-5 shadow-sm hover:border-teal-500/40 hover:shadow-xl hover:-translate-y-0.5 transition-all space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300 border border-sky-500/25 uppercase">
                        {attack.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${RISK_BADGE_CLASS[attack.riskLevel]}`}>
                        Risk: {attack.riskLevel}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-start gap-2">
                      <Bug className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                      <span>{attack.title}</span>
                    </h2>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {attack.summary}
                    </p>

                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-3 text-[11px] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/80">
                      <strong className="text-teal-700 dark:text-teal-400 font-bold block mb-0.5">Educational Explanation:</strong>
                      {attack.educationalNote}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {attack.tags.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="text-[9px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/attacks/${attack.slug}/`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      Launch Simulator
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                No attack simulations match your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'side-channel-lab' && (
        <section
          role="tabpanel"
          aria-label="Featured Power and Cache Side-Channel Lab"
          className="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-500/5 via-transparent to-transparent p-1"
        >
          <SideChannelWaveformLab headingLevel="h2" />
        </section>
      )}

      {activeTab === 'automated-workbench' && (
        <section
          role="tabpanel"
          aria-label="Featured Automated Workbench"
          className="rounded-2xl border border-teal-500/30 bg-gradient-to-r from-teal-500/5 via-transparent to-transparent p-1"
        >
          <AutomatedCryptanalysisWorkbench headingLevel="h2" />
        </section>
      )}
    </PracticePageTemplate>
  );
}
