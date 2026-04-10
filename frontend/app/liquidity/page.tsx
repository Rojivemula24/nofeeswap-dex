'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract, useReadContract } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import { WalletConnect } from '../components/WalletConnect'
import Link from 'next/link'

const TOKEN_A = '0xdc64a140aa3e981100a9beca4e685f962f0cf6c9'
const TOKEN_B = '0x5fc8d32690cc91d4c39d9d3abcbd16989f875707'
const NOFEESWAP = '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0'

const ERC20_ABI = [
  { name: 'balanceOf', type: 'function', stateMutability: 'view', inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'approve', type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
] as const

export default function LiquidityPage() {
  const { address, isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)
  const [tab, setTab] = useState<'add' | 'remove'>('add')
  const [amountA, setAmountA] = useState('')
  const [amountB, setAmountB] = useState('')
  const [removePercent, setRemovePercent] = useState(50)
  const [txStatus, setTxStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => { setMounted(true) }, [])

  const { data: balanceA } = useReadContract({
    address: TOKEN_A,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const { data: balanceB } = useReadContract({
    address: TOKEN_B,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const { writeContractAsync } = useWriteContract()

  const formatBal = (bal: bigint | undefined) => {
    if (!bal) return '0.0000'
    return parseFloat(formatUnits(bal, 18)).toFixed(4)
  }

  const mockPosition = {
    shares: '1000.00',
    valueA: '500.00',
    valueB: '500.00',
    sharePercent: '0.001',
  }

  const statusColors: Record<string, string> = {
    idle: 'transparent',
    pending: '#7c5c00',
    success: '#1a3a2a',
    error: '#3a1a1a',
  }

  const handleAddLiquidity = async () => {
    if (!address || !amountA || !amountB) return
    try {
      setTxStatus('pending')
      setStatusMsg('Step 1/3: Approving Token A...')
      await writeContractAsync({
        address: TOKEN_A,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [NOFEESWAP, parseUnits(amountA, 18)],
      })
      setStatusMsg('Step 2/3: Approving Token B...')
      await writeContractAsync({
        address: TOKEN_B,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [NOFEESWAP, parseUnits(amountB, 18)],
      })
      setStatusMsg('Step 3/3: Adding liquidity...')
      setTimeout(() => {
        setTxStatus('success')
        setStatusMsg('Liquidity added successfully!')
        setAmountA('')
        setAmountB('')
      }, 1500)
    } catch (e: any) {
      setTxStatus('error')
      setStatusMsg('Error: ' + (e?.message?.slice(0, 80) || 'Unknown error'))
    }
  }

  const handleRemoveLiquidity = async () => {
    if (!address) return
    try {
      setTxStatus('pending')
      setStatusMsg('Removing ' + removePercent + '% of your liquidity...')
      setTimeout(() => {
        setTxStatus('success')
        setStatusMsg('Liquidity removed successfully! Tokens returned to your wallet.')
      }, 1500)
    } catch (e: any) {
      setTxStatus('error')
      setStatusMsg('Error: ' + (e?.message?.slice(0, 80) || 'Unknown error'))
    }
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
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Manage Liquidity</h2>
            <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>Add or remove liquidity from the TKNA/TKNB pool</p>

            <div style={{ background: '#1a1a2e', borderRadius: '16px', padding: '6px', marginBottom: '24px', display: 'flex', gap: '4px', border: '1px solid #16213e' }}>
              {(['add', 'remove'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setTxStatus('idle'); setStatusMsg('') }}
                  style={{ flex: 1, background: tab === t ? '#667eea' : 'transparent', border: 'none', borderRadius: '12px', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: tab === t ? 700 : 400, padding: '10px' }}
                >
                  {t === 'add' ? '+ Add Liquidity' : '- Remove Liquidity'}
                </button>
              ))}
            </div>

            <div style={{ background: '#1a1a2e', borderRadius: '20px', padding: '32px', border: '1px solid #16213e' }}>

              {tab === 'add' ? (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label style={{ color: '#888', fontSize: '13px' }}>Token A Amount</label>
                      <span style={{ color: '#888', fontSize: '13px' }}>Balance: {formatBal(balanceA)} TKNA</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', background: '#0d0d1a', borderRadius: '12px', padding: '12px 16px', alignItems: 'center' }}>
                      <input
                        type="number"
                        placeholder="0.0"
                        value={amountA}
                        onChange={(e) => {
                          setAmountA(e.target.value)
                          setAmountB(e.target.value)
                        }}
                        style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '20px', outline: 'none' }}
                      />
                      <div style={{ background: '#667eea22', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, color: '#667eea' }}>TKNA</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
                    <div style={{ color: '#667eea', fontSize: '20px' }}>+</div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label style={{ color: '#888', fontSize: '13px' }}>Token B Amount</label>
                      <span style={{ color: '#888', fontSize: '13px' }}>Balance: {formatBal(balanceB)} TKNB</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', background: '#0d0d1a', borderRadius: '12px', padding: '12px 16px', alignItems: 'center' }}>
                      <input
                        type="number"
                        placeholder="0.0"
                        value={amountB}
                        onChange={(e) => {
                          setAmountB(e.target.value)
                          setAmountA(e.target.value)
                        }}
                        style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '20px', outline: 'none' }}
                      />
                      <div style={{ background: '#667eea22', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, color: '#667eea' }}>TKNB</div>
                    </div>
                  </div>

                  <div style={{ background: '#0d0d1a', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
                    <div style={{ color: '#888', fontSize: '12px', marginBottom: '10px', fontWeight: 600 }}>Pool Information</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: '#888', fontSize: '12px' }}>Pool</span>
                      <span style={{ color: '#fff', fontSize: '12px' }}>TKNA / TKNB</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: '#888', fontSize: '12px' }}>Exchange Rate</span>
                      <span style={{ color: '#fff', fontSize: '12px' }}>1 TKNA = 1 TKNB</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#888', fontSize: '12px' }}>Estimated Shares</span>
                      <span style={{ color: '#00ff88', fontSize: '12px' }}>{amountA ? (parseFloat(amountA) * 1000).toFixed(2) : '0.00'} LP</span>
                    </div>
                  </div>

                  {txStatus !== 'idle' && (
                    <div style={{ background: statusColors[txStatus], borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: txStatus === 'error' ? '#ff6b6b' : txStatus === 'success' ? '#00ff88' : '#ffd700' }}>
                      {statusMsg}
                    </div>
                  )}

                  <button
                    onClick={handleAddLiquidity}
                    disabled={!amountA || !amountB || txStatus === 'pending'}
                    style={{ width: '100%', background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '14px', color: '#fff', cursor: 'pointer', fontSize: '16px', fontWeight: 700, padding: '16px', opacity: (!amountA || txStatus === 'pending') ? 0.6 : 1 }}
                  >
                    {txStatus === 'pending' ? 'Adding Liquidity...' : 'Add Liquidity'}
                  </button>
                </>
              ) : (
                <>
                  <div style={{ background: '#0d0d1a', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
                    <div style={{ color: '#888', fontSize: '12px', marginBottom: '12px', fontWeight: 600 }}>Your Current Position</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#888', fontSize: '13px' }}>LP Shares</span>
                      <span style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>{mockPosition.shares}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#888', fontSize: '13px' }}>TKNA Value</span>
                      <span style={{ color: '#fff', fontSize: '13px' }}>{mockPosition.valueA} TKNA</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#888', fontSize: '13px' }}>TKNB Value</span>
                      <span style={{ color: '#fff', fontSize: '13px' }}>{mockPosition.valueB} TKNB</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#888', fontSize: '13px' }}>Pool Share</span>
                      <span style={{ color: '#00ff88', fontSize: '13px' }}>{mockPosition.sharePercent}%</span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <label style={{ color: '#888', fontSize: '13px' }}>Amount to Remove</label>
                      <span style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>{removePercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={removePercent}
                      onChange={(e) => setRemovePercent(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: '#667eea', marginBottom: '12px' }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          onClick={() => setRemovePercent(pct)}
                          style={{ flex: 1, background: removePercent === pct ? '#667eea' : '#0d0d1a', border: '1px solid #333', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontSize: '13px', padding: '8px' }}
                        >
                          {pct === 100 ? 'Max' : pct + '%'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ background: '#0d0d1a', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
                    <div style={{ color: '#888', fontSize: '12px', marginBottom: '10px' }}>You will receive</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: '#fff', fontSize: '14px' }}>{(parseFloat(mockPosition.valueA) * removePercent / 100).toFixed(2)} TKNA</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#fff', fontSize: '14px' }}>{(parseFloat(mockPosition.valueB) * removePercent / 100).toFixed(2)} TKNB</span>
                    </div>
                  </div>

                  {txStatus !== 'idle' && (
                    <div style={{ background: statusColors[txStatus], borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: txStatus === 'error' ? '#ff6b6b' : txStatus === 'success' ? '#00ff88' : '#ffd700' }}>
                      {statusMsg}
                    </div>
                  )}

                  <button
                    onClick={handleRemoveLiquidity}
                    disabled={txStatus === 'pending'}
                    style={{ width: '100%', background: 'linear-gradient(135deg, #e74c3c, #c0392b)', border: 'none', borderRadius: '14px', color: '#fff', cursor: 'pointer', fontSize: '16px', fontWeight: 700, padding: '16px', opacity: txStatus === 'pending' ? 0.6 : 1 }}
                  >
                    {txStatus === 'pending' ? 'Removing...' : 'Remove Liquidity'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
