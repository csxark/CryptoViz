import React from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import ModesLab from '../../../components/modes/ModesLab'

describe('ModesLab Block Grouping & Error Propagation', () => {
  it('renders plaintext input and byte flip slider', () => {
    render(<ModesLab />)

    expect(screen.getByLabelText(/Plaintext \(ASCII\)/i)).toBeDefined()
    expect(screen.getByLabelText(/Flip one plaintext byte/i)).toBeDefined()
  })

  it('displays cipher mode comparison and byte highlight indicator', async () => {
    render(<ModesLab />)

    expect(screen.getByRole('region', { name: /Cipher mode comparison/i })).toBeDefined()
    expect(screen.getByText(/Flip one plaintext byte/i)).toBeDefined()
    expect(await screen.findByText('CBC')).toBeDefined()
    expect(await screen.findByText('CTR')).toBeDefined()
  })

  it('renders without crashing and computes results when window.Worker is unavailable (SSR/JSDOM safety)', async () => {
    expect(typeof Worker).toBe('undefined')

    render(<ModesLab />)

    expect(await screen.findByText('ECB')).toBeDefined()
  })
})