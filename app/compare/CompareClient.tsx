'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import ReferencePageTemplate from "@/components/layout/ReferencePageTemplate";
import WorkspaceLayout from '../../components/layout/WorkspaceLayout'
import CipherComparisonPanel from '../../components/compare/CipherComparisonPanel'
import ComparisonControls from '../../components/compare/ComparisonControls'
import { CIPHER_REGISTRY } from '../../lib/cipher/registry'
import { swapComparisonSelection } from '../../lib/utils/cipherComparison'
import type { CipherResult } from '../../lib/cipher/types'
import { downloadCSV } from '../../lib/utils/csvExport'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const DEFAULT_LEFT_CIPHER = 'caesar'
const DEFAULT_RIGHT_CIPHER = 'vigenere'

export default function CompareClient() {
  const [leftCipherId, setLeftCipherId] = useState(DEFAULT_LEFT_CIPHER)
  const [rightCipherId, setRightCipherId] = useState(DEFAULT_RIGHT_CIPHER)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlLeft = params.get('left')
    const urlRight = params.get('right')
    if (urlLeft && CIPHER_REGISTRY.some((cipher) => cipher.id === urlLeft)) {
      setLeftCipherId(urlLeft)
    }
    if (urlRight && CIPHER_REGISTRY.some((cipher) => cipher.id === urlRight)) {
      setRightCipherId(urlRight)
    }
  }, [])
  const [sharedInput, setSharedInput] = useState('ATTACKATDAWN')
  const [resetToken, setResetToken] = useState(0)

  const [leftResult, setLeftResult] = useState<CipherResult | null>(null)
  const [rightResult, setRightResult] = useState<CipherResult | null>(null)

  const leftCipher = useMemo(
    () =>
      CIPHER_REGISTRY.find((cipher) => cipher.id === leftCipherId) ??
      CIPHER_REGISTRY[0],
    [leftCipherId],
  )

  const rightCipher = useMemo(
    () =>
      CIPHER_REGISTRY.find((cipher) => cipher.id === rightCipherId) ??
      CIPHER_REGISTRY[1],
    [rightCipherId],
  )

  const handleSwap = () => {
    const next = swapComparisonSelection({
      leftCipherId,
      rightCipherId,
    })
    setLeftCipherId(next.leftCipherId)
    setRightCipherId(next.rightCipherId)
    setLeftResult(rightResult)
    setRightResult(leftResult)
  }

  const handleReset = () => {
    setLeftCipherId(DEFAULT_LEFT_CIPHER)
    setRightCipherId(DEFAULT_RIGHT_CIPHER)
    setSharedInput('ATTACKATDAWN')
    setLeftResult(null)
    setRightResult(null)
    setResetToken((current) => current + 1)
  }

  const handleExport = () => {
    const headers = ['Cipher', 'Output Length', 'Duration (ms)', 'Steps']
    const rows = []

    if (leftResult) {
      rows.push([
        leftCipher.name,
        leftResult.output.length,
        leftResult.durationMs.toFixed(4),
        leftResult.steps.length,
      ])
    }
    if (rightResult) {
      rows.push([
        rightCipher.name,
        rightResult.output.length,
        rightResult.durationMs.toFixed(4),
        rightResult.steps.length,
      ])
    }

    if (rows.length === 0) return

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n')

    downloadCSV(csv, 'comparison-results.csv')
  }

  const chartData = useMemo(() => {
    const data = []
    if (leftResult) {
      data.push({
        name: leftCipher.name,
        duration: leftResult.durationMs,
      })
    }
    if (rightResult) {
      data.push({
        name: rightCipher.name,
        duration: rightResult.durationMs,
      })
    }
    return data
  }, [leftResult, rightResult, leftCipher.name, rightCipher.name])

  return (
    <WorkspaceLayout activeCipherId={leftCipherId}>
<ReferencePageTemplate
    title="Compare Ciphers Side by Side"
    description="Run identical inputs through two algorithms concurrently to evaluate differences in key schedules, output lengths, execution times, and security properties."
    eyebrow="Side-by-Side Comparison"
    breadcrumbs={[
      { label: "Reference" },
      { label: "Cipher Comparison" },
    ]}
  >

        <ComparisonControls
          ciphers={CIPHER_REGISTRY}
          leftCipherId={leftCipher.id}
          rightCipherId={rightCipher.id}
          sharedInput={sharedInput}
          onLeftCipherChange={setLeftCipherId}
          onRightCipherChange={setRightCipherId}
          onSharedInputChange={setSharedInput}
          onSwap={handleSwap}
          onReset={handleReset}
        />

        {chartData.length > 0 && (
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-zinc-500">Execution Time Comparison (ms)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#52525b" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#71717a' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#71717a' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e4e4e7', backgroundColor: 'var(--color-bg, #18181b)' }}
                    itemStyle={{ fontSize: '14px', fontWeight: 500, color: '#0d9488' }}
                    labelStyle={{ color: '#a1a1aa' }}
                    cursor={{ fill: 'transparent' }}
                  />
                  <Bar dataKey="duration" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <section
          aria-label="Cipher comparison results"
          className="grid gap-6 lg:grid-cols-2"
        >
          <CipherComparisonPanel
            key={`left-${leftCipher.id}`}
            cipher={leftCipher}
            sharedInput={sharedInput}
            panelLabel="Cipher A"
            resetToken={resetToken}
            onResult={setLeftResult}
          />
          <CipherComparisonPanel
            key={`right-${rightCipher.id}`}
            cipher={rightCipher}
            sharedInput={sharedInput}
            panelLabel="Cipher B"
            resetToken={resetToken}
            onResult={setRightResult}
          />
        </section>

        <section
          aria-labelledby="compare-guide-heading"
          className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-6 dark:border-zinc-800 dark:bg-zinc-900/40 space-y-3"
        >
          <h2 id="compare-guide-heading" className="text-base font-bold text-zinc-900 dark:text-white">
            What Side-by-Side Comparison Evaluates
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Contrast classical substitution ciphers, modern authenticated symmetric ciphers (AES-GCM, ChaCha20), cryptographic hash functions (SHA-256, BLAKE3), and public-key schemes on identical inputs. Review round execution steps, output encoding length, timing behavior, and NIST SP 800-57 lifecycle status side by side.
          </p>
          <nav aria-label="Popular comparison destinations" className="flex flex-wrap gap-3 text-sm font-medium">
            <Link href="/benchmark/" className="text-teal-600 hover:underline dark:text-teal-400">
              Performance Benchmark
            </Link>
            <Link href="/matrix/" className="text-teal-600 hover:underline dark:text-teal-400">
              Algorithm Compatibility Matrix
            </Link>
            <Link href="/visualizer/aes/" className="text-teal-600 hover:underline dark:text-teal-400">
              AES Visualizer
            </Link>
            <Link href="/visualizer/rsa/" className="text-teal-600 hover:underline dark:text-teal-400">
              RSA Visualizer
            </Link>
            <Link href="/visualizer/sha256/" className="text-teal-600 hover:underline dark:text-teal-400">
              SHA-256 Visualizer
            </Link>
            <Link href="/cipher-lifecycle/" className="text-teal-600 hover:underline dark:text-teal-400">
              Security Lifecycle Guide
            </Link>
          </nav>
        </section>
      </ReferencePageTemplate>
    </WorkspaceLayout>
  )
}