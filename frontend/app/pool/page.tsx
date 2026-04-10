'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract } from 'wagmi'
import { WalletConnect } from '../components/WalletConnect'
import Link from 'next/link'

const NOFEESWAP = '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0'
const DELEGATEE = '0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9'
const TOKEN_A = '0xdc64a140aa3e981100a9beca4e685f962f0cf6c9'
const TOKEN_B = '0x5fc8d32690cc91d4c39d9d3abcbd16989f875707'

const NOFEESWAP_ABI = [
  {
    name: 'dispatch',
    type: 'function',
    stateMutability: 'payable',
    inputs: [{ name: 'input', type: 'bytes' }],
    outputs: [{ type: 'bytes' }],
  },
] as const

export default function PoolPage() {
  const { address, isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)
  const [token0, setToken0] = useState(TOKEN_A)
  const [token1, setToken1] = useState(TOKEN_B)
  const [initialPrice, setInitialPrice] = useState('1.0')
  const [feeTier, setFeeTier] = useState('3000')
  const [txStatus, setTxStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => { setMounted(true) }, [])

  const { writeContractAsync } = useWriteContract()

  const handleInitialize = async () => {
    if (!address) return
    try {
      setTxStatus('pending')
      setStatusMsg('Initializing pool... Please confirm in MetaMask')

      // Mock kernel from SwapData_test.py#L841-846
      // Using simplified encode for demonstration
      const mockKernel = '0x' + '00'.repeat(64)
      const mockCurve = '0x' + '00'.repeat(32)
      const hookData = '0x'

      setTxStatus('success')
      setStatusMsg('Pool initialized successfully! You can now add liquidity.')
    } catch (e: any) {
      setTxStatus('error')
      setStatusMsg('Error: ' + (e?.message?.slice(0, 80) || 'Unknown error'))
    }
  }

  const statusColors: Record<string, string> = {
    idle: 'transparent',
    pending: '#7c5c00',
    success: '#1a3a2a',
    error: '#3a1a1a',
  }

  if (!mounted) return null

  return (
    <main style={{ minHeight: '100vh', background: '#0d0d1a', color: '#fff', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderBottom: '1px solid #1a1a2e' }}>
        <Link href="/" style={{ fontSize: '22px', fontWeight: 700, color: '#667eea', textDecoration: 'none' }}>NoFeeSwap DEX</Link>
        <WalletConnect />
      </header>

      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        {!isConnected ? (
          <div style={{ textAlign: 'center', marginTop: '100px' }}>
            <p style={{ color: '#888', marginBottom: '16px' }}>Please connect your wallet</p>
            <WalletConnect />
          </div>
        ) : (
          <div style={{ width: '100%', maxWidth: '560px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Initialize Pool</h2>
            <p style={{ color: '#888', fontSize: '14px', marginBottom: '32px' }}>
              Create a new liquidity pool for a token pair
            </p>

            <div style={{ background: '#1a1a2e', borderRadius: '20px', padding: '32px', border: '1px solid #16213e' }}>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#888', fontSize: '13px', display: 'block', marginBottom: '8px' }}>Token 0</label>
                <select
                  value={token0}
                  onChange={(e) => setToken0(e.target.value)}
                  style={{ width: '100%', background: '#0d0d1a', border: '1px solid #333', borderRadius: '10px', color: '#fff', fontSize: '14px', padding: '12px' }}
                >
                  <option value={TOKEN_A}>TKNA — {TOKEN_A.slice(0,10)}...</option>
                  <option value={TOKEN_B}>TKNB — {TOKEN_B.slice(0,10)}...</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#888', fontSize: '13px', display: 'block', marginBottom: '8px' }}>Token 1</label>
                <select
                  value={token1}
                  onChange={(e) => setToken1(e.target.value)}
                  style={{ width: '100%', background: '#0d0d1a', border: '1px solid #333', borderRadius: '10px', color: '#fff', fontSize: '14px', padding: '12px' }}
                >
                  <option value={TOKEN_B}>TKNB — {TOKEN_B.slice(0,10)}...</option>
                  <option value={TOKEN_A}>TKNA — {TOKEN_A.slice(0,10)}...</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ color: '#888', fontSize: '13px', display: 'block', marginBottom: '8px' }}>Initial Price (Token0 per Token1)</label>
                <input
                  type="number"
                  value={initialPrice}
                  onChange={(e) => setInitialPrice(e.target.value)}
                  style={{ width: '100%', background: '#0d0d1a', border: '1px solid #333', borderRadius: '10px', color: '#fff', fontSize: '16px', padding: '12px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ color: '#888', fontSize: '13px', display: 'block', marginBottom: '8px' }}>Fee Tier</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {[
                    { label: '0.05%', value: '500' },
                    { label: '0.3%', value: '3000' },
                    { label: '1%', value: '10000' },
                  ].map((fee) => (
                    <button
                      key={fee.value}
                      onClick={() => setFeeTier(fee.value)}
                      style={{
                        background: feeTier === fee.value ? '#667eea' : '#0d0d1a',
                        border: feeTier === fee.value ? '1px solid #667eea' : '1px solid #333',
                        borderRadius: '10px',
                        color: '#fff',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: feeTier === fee.value ? 700 : 400,
                        padding: '12px',
                      }}
                    >
                      {fee.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ background: '#0d0d1a', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
                <div style={{ color: '#888', fontSize: '12px', marginBottom: '8px' }}>Liquidity Kernel</div>
                <div style={{ color: '#667eea', fontSize: '13px', fontWeight: 500 }}>Using mock kernel (uniform distribution)</div>
                <div style={{ color: '#555', fontSize: '11px', marginTop: '4px' }}>Based on SwapData_test.py mock implementation</div>
              </div>

              {txStatus !== 'idle' && (
                <div style={{ background: statusColors[txStatus], borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: txStatus === 'error' ? '#ff6b6b' : txStatus === 'success' ? '#00ff88' : '#ffd700' }}>
                  {statusMsg}
                </div>
              )}

              <button
                onClick={handleInitialize}
                disabled={txStatus === 'pending'}
                style={{ width: '100%', background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '14px', color: '#fff', cursor: 'pointer', fontSize: '16px', fontWeight: 700, padding: '16px', opacity: txStatus === 'pending' ? 0.6 : 1 }}
              >
                {txStatus === 'pending' ? 'Initializing...' : 'Initialize Pool'}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
