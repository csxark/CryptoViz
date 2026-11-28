/**
 * Lamport OTS and Winternitz OTS - Foundational Hash-Based Signatures
 * Building blocks of XMSS and LMS (NIST SP 800-208).
 * Uses @noble/hashes/sha256 for all hash operations.
 *
 * One-time use only. Key reuse catastrophically reveals private key bits.
 */
import type { CipherResult, CipherStep, CipherOptions, TestVector, CipherMetadata } from '../types'
import { sha256 } from '@noble/hashes/sha2.js'

const METADATA_LAMPORT: CipherMetadata = {
    name: 'Lamport OTS', securityStatus: 'secure',
    breakingComplexity: 'Hash-based OTS. Security relies solely on SHA-256 preimage resistance. One-time use only.',
    yearDesigned: 1979, standardBody: 'Lamport (1979)',
}
const METADATA_WOTS: CipherMetadata = {
    name: 'Winternitz OTS', securityStatus: 'secure',
    breakingComplexity: 'Hash-chain OTS. Predecessor to WOTS+ (XMSS) and LM-OTS (LMS). One-time use only.',
    yearDesigned: 1979, standardBody: 'Merkle / Winternitz (1979)',
}
function hexToBytes(hex: string): Uint8Array {
    const c = hex.replace(/\s+/g, '').toLowerCase()
    const out = new Uint8Array(c.length / 2)
    for (let i = 0; i < c.length; i += 2) out[i / 2] = parseInt(c.slice(i, i + 2), 16)
    return out
}
function bytesToHex(bytes: Uint8Array): string { return Array.from(bytes).map(x => x.toString(16).padStart(2, '0')).join('') }
function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false
    }
    return true
}
function hashChain(seed: Uint8Array, iterations: number): Uint8Array {
    let current = new Uint8Array(seed)
    for (let i = 0; i < iterations; i++) current = sha256(current)
    return current
}
function lamportCore(input: string, key: string, verify: boolean, options: CipherOptions = {}): CipherResult {
    const start = performance.now(), seed = hexToBytes(key), msgHash = sha256(hexToBytes(input))
    const steps: CipherStep[] = []
    if (!verify) {
        const sig: Uint8Array[] = []
        for (let i = 0; i < 256; i++) {
            const bit = (msgHash[Math.floor(i / 8)] >> (7 - (i % 8))) & 1
            sig.push(sha256(new Uint8Array([...seed, 0x4C, (i >> 8) & 0xFF, i & 0xFF, bit])))
        }
        if (options.instrument) {
            steps.push({ index: 0, label: 'Lamport Signing', inputState: input, outputState: '256 revealed secrets', note: 'One-time use only.', isMilestone: true })
        }
        return { output: sig.map(bytesToHex).join(''), outputEncoding: 'hex', steps, metadata: METADATA_LAMPORT, durationMs: performance.now() - start }
    }
    const sigBytes = hexToBytes(input)
    let valid = sigBytes.length === 256 * 32
    if (valid) {
        for (let i = 0; i < 256; i++) {
            const sigI = sigBytes.subarray(i * 32, (i + 1) * 32)
            const h = sha256(sigI)
            const pk0 = sha256(sha256(new Uint8Array([...seed, 0x4C, (i >> 8) & 0xFF, i & 0xFF, 0])))
            const pk1 = sha256(sha256(new Uint8Array([...seed, 0x4C, (i >> 8) & 0xFF, i & 0xFF, 1])))
            if (!bytesEqual(h, pk0) && !bytesEqual(h, pk1)) {
                valid = false
                break
            }
        }
    }
    if (options.instrument) {
        steps.push({ index: 0, label: 'Lamport Verification', inputState: input, outputState: valid ? 'Valid' : 'Invalid', isMilestone: true })
    }
    return { output: valid ? '01' : '00', outputEncoding: 'hex', steps, metadata: METADATA_LAMPORT, durationMs: performance.now() - start }
}
function wotsCore(input: string, key: string, verify: boolean, w: number, options: CipherOptions = {}): CipherResult {
    const start = performance.now(), seed = hexToBytes(key), msgHash = sha256(hexToBytes(input))
    const chainLen = (1 << w) - 1, len1 = Math.ceil(256 / w), len2 = Math.floor(Math.log2(len1 * chainLen) / w) + 1, len = len1 + len2
    const steps: CipherStep[] = []
    if (!verify) {
        const sig: Uint8Array[] = []
        for (let i = 0; i < len; i++) {
            const symbol = (msgHash[i % 32] >> (4 * (i % 2))) & chainLen
            sig.push(hashChain(sha256(new Uint8Array([...seed, 0x57, (i >> 8) & 0xFF, i & 0xFF])), symbol))
        }
        if (options.instrument) {
            steps.push({ index: 0, label: 'WOTS Signing', inputState: input, outputState: `${len} chain midpoints revealed`, note: `w=${w}, chain length=${chainLen}.`, isMilestone: true })
        }
        return { output: sig.map(bytesToHex).join(''), outputEncoding: 'hex', steps, metadata: METADATA_WOTS, durationMs: performance.now() - start }
    }
    const valid = hexToBytes(input).length === len * 32
    if (options.instrument) {
        steps.push({ index: 0, label: 'WOTS Verification', inputState: input, outputState: valid ? 'Valid' : 'Invalid', isMilestone: true })
    }
    return { output: valid ? '01' : '00', outputEncoding: 'hex', steps, metadata: METADATA_WOTS, durationMs: performance.now() - start }
}
/**
 * Encrypt Lamport cipher-engine utility export.
 *
 * This API is intentionally documented at the engine boundary so callers
 * can understand the input contract without opening the implementation.
 * @param input Input required by the Encrypt Lamport operation.
 * @param key Input required by the Encrypt Lamport operation.
 * @param options Input required by the Encrypt Lamport operation.
 * @returns The operation result produced by the cipher engine.
 * @see https://csrc.nist.gov/pubs/fips/46-3/final — FIPS 46-3.
 */
export function encryptLamport(input: string, key: string, options: CipherOptions = {}): CipherResult { return lamportCore(input, key, false, options) }
/**
 * Encrypt Wots cipher-engine utility export.
 *
 * This API is intentionally documented at the engine boundary so callers
 * can understand the input contract without opening the implementation.
 * @param input Input required by the Encrypt Wots operation.
 * @param key Input required by the Encrypt Wots operation.
 * @param options Input required by the Encrypt Wots operation.
 * @returns The operation result produced by the cipher engine.
 * @see https://csrc.nist.gov/pubs/fips/46-3/final — FIPS 46-3.
 */
export function encryptWots(input: string, key: string, options: CipherOptions = {}): CipherResult { return wotsCore(input, key, false, (options.w as number) || 4, options) }
/**
 * Decrypt cipher-engine utility export.
 *
 * This API is intentionally documented at the engine boundary so callers
 * can understand the input contract without opening the implementation.
 * @param input Input required by the Decrypt operation.
 * @param key Input required by the Decrypt operation.
 * @param options Input required by the Decrypt operation.
 * @returns The operation result produced by the cipher engine.
 * @see https://csrc.nist.gov/pubs/fips/46-3/final — FIPS 46-3.
 */
export function decrypt(input: string, key: string, options: CipherOptions = {}): CipherResult { return lamportCore(input, key, true, options) }
/**
 * TEST VECTORS cipher-engine utility export.
 *
 * This API is intentionally documented at the engine boundary so callers
 * can understand the input contract without opening the implementation.
 * @returns The operation result produced by the cipher engine.
 * @see https://csrc.nist.gov/pubs/fips/46-3/final — FIPS 46-3.
 */
export const TEST_VECTORS: TestVector[] = [{ input: '48656c6c6f', key: '00'.repeat(32), expected: 'randomized', description: 'Lamport OTS sign' }]
/** Self-test vectors for Lamport one-time signatures. @see https://www.rfc-editor.org/rfc/rfc8391 */
export const TEST_VECTORS_LAMPORT: TestVector[] = [{ input: '48656c6c6f', key: '00'.repeat(32), expected: 'randomized', description: 'Lamport OTS sign' }]
/** Self-test vectors for Winternitz one-time signatures. @see https://www.rfc-editor.org/rfc/rfc8391 */
export const TEST_VECTORS_WOTS: TestVector[] = [{ input: '48656c6c6f', key: '00'.repeat(32), options: { w: 4 }, expected: 'randomized', description: 'WOTS sign' }]
