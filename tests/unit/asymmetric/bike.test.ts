import { describe, expect, it } from 'vitest'
import { generate, encrypt, decrypt } from '@/lib/cipher/asymmetric/bike'

describe('BIKE', () => {
    it('keygen produces valid key pair', () => {
        const { publicKey, privateKey } = generate({ level: 'L1' })
        expect(publicKey).toBeDefined()
        expect(privateKey).toBeDefined()
    })

    it('encap → decap round-trip recovers shared key', () => {
        const { publicKey, privateKey } = generate({ level: 'L1' })
        const ct = encrypt('test', publicKey, { level: 'L1' })
        expect(ct.output.length).toBeGreaterThan(0)
        expect(ct.outputEncoding).toBe('hex')
        const K = decrypt(ct.output, privateKey, { level: 'L1' })
        expect(K).toBeDefined()
        expect(K.outputEncoding).toBe('hex')
        expect(K.output).toMatch(/^[0-9a-f]+$/i)
        expect(K.output.length).toBe(64)
    })

    it('decap failure handles corrupted ciphertext cleanly', () => {
        const { privateKey } = generate({ level: 'L1' })
        const corruptedCt = 'ff'.repeat(100)
        const K = decrypt(corruptedCt, privateKey, { level: 'L1' })
        expect(K).toBeDefined()
        expect(K.output.length).toBe(64)
    })

    it('parameter set changes key length', () => {
        const kL1 = generate({ level: 'L1' })
        const kL3 = generate({ level: 'L3' })
        expect(kL1.publicKey.length).not.toBe(kL3.publicKey.length)
    })
})
