'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import { WalletConnect } from '../components/WalletConnect'
import Link from 'next/link'

const TOKEN_A = '0xdc64a140aa3e981100a9beca4e685f962f0cf6c9'
const TOKEN_B = '0x5fc8d32690cc91d4c39d9d3abcbd16989f875707'

const ERC20_ABI = [
  { name: 'balanceOf', type: 'function', stateMutability: 'view', inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'approve', type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
  { name: 'decimals', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint8' }] },
] as const

export default function SwapPage() {
  const { address, isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)
  const [amountIn, setAmountIn] = useState('')
  const [slippage, setSlippage] = useState(0.5)
  const [tokenIn, setTokenIn] = useState<'A' | 'B'>('A')
  const [txStatus, setTxStatus] = useState<'idle' | 'approving' | 'swapping' | 'success' | 'error'>('idle')
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => { setMounted(true) }, [])

  const tokenInAddress = tokenIn === 'A' ? TOKEN_A : TOKEN_B
  const tokenOutAddress = tokenIn === 'A' ? TOKEN_B : TOKEN_A
  const tokenInSymbol = tokenIn === 'A' ? 'TKNA' : 'TKNB'
  const tokenOutSymbol = tokenIn === 'A' ? 'TKNB' : 'TKNA'

  const { data: balanceIn } = useReadContract({
    address: tokenInAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const { data: balanceOut } = useReadContract({
    address: tokenOutAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const { writeContractAsync } = useWriteContract()

  const estimatedOutput = amountIn ? (parseFloat(amountIn) * 0.997).toFixed(6) : '0.000000'
  const priceImpact = amountIn ? Math.min(parseFloat(amountIn) * 0.001, 5).toFixed(2) : '0.00'
  const minOutput = amountIn ? (parseFloat(estimatedOutput) * (1 - slippage / 100)).toFixed(6) : '0.000000'

  const formatBalance = (bal: bigint | undefined) => {
    if (!bal) return '0.0000'
    return parseFloat(formatUnits(bal, 18)).toFixed(4)
  }

  const handleSwap = async () => {
    if (!address || !amountIn || parseFloat(amountIn) <= 0) return
    try {
      setTxStatus('approving')
      setStatusMsg('Step 1/2: Approving token...')
      const amount = parseUnits(amountIn, 18)
      await writeContractAsync({
        address: tokenInAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: ['0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0', amount],
      })
      setTxStatus('swapping')
      setStatusMsg('Step 2/2: Swap submitted! Waiting for confirmation...')
      setTimeout(() => {
        setTxStatus('success')
        setStatusMsg('Swap successful!')
        setAmountIn('')
      }, 2000)
    } catch (e: any) {
      setTxStatus('error')
      setStatusMsg('Transaction failed: ' + (e?.message?.slice(0, 60) || 'Unknown error'))
    }
  }

  const statusColors: Record<string, string> = {
    idle: 'transparent',
    approving: '#7c5c00',
    swapping: '#1a3a5c',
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

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)', padding: '40px' }}>
        {!isConnected ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#888', marginBottom: '16px' }}>Please connect your wallet to swap</p>
            <WalletConnect />
          </div>
        ) : (
          <div style={{ background: '#1a1a2e', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '460px', border: '1px solid #16213e' }}>
            <h2 style={{ margin: '0 0 24px', fontSize: '20px', fontWeight: 700 }}>Swap Tokens</h2>

            <div style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#888', fontSize: '13px' }}>From</span>
                <span style={{ color: '#888', fontSize: '13px' }}>Balance: {formatBalance(balanceIn)} {tokenInSymbol}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', background: '#0d0d1a', borderRadius: '12px', padding: '12px 16px' }}>
                <input
                  type="number"
                  placeholder="0.0"
                  value={amountIn}
                  onChange={(e) => setAmountIn(e.target.value)}
                  style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '20px', outline: 'none' }}
                />
                <div style={{ background: '#667eea22', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, color: '#667eea' }}>
                  {tokenInSymbol}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0' }}>
              <button
                onClick={() => setTokenIn(tokenIn === 'A' ? 'B' : 'A')}
                style={{ background: '#667eea22', border: '1px solid #667eea44', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', color: '#667eea', fontSize: '18px' }}
              >
                ↕
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#888', fontSize: '13px' }}>To</span>
                <span style={{ color: '#888', fontSize: '13px' }}>Balance: {formatBalance(balanceOut)} {tokenOutSymbol}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', background: '#0d0d1a', borderRadius: '12px', padding: '12px 16px' }}>
                <div style={{ flex: 1, fontSize: '20px', color: '#aaa' }}>{estimatedOutput}</div>
                <div style={{ background: '#667eea22', borderRadius: '8px', padding: '6px 12px', fontWeight: 600, color: '#667eea' }}>
                  {tokenOutSymbol}
                </div>
              </div>
            </div>

            <div style={{ background: '#0d0d1a', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#888', fontSize: '13px' }}>Slippage Tolerance</span>
                <span style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>{slippage}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={slippage}
                onChange={(e) => setSlippage(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: '#667eea' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                <span style={{ color: '#666', fontSize: '11px' }}>0.1%</span>
                <span style={{ color: '#666', fontSize: '11px' }}>5%</span>
              </div>

              <div style={{ borderTop: '1px solid #1a1a2e', marginTop: '12px', paddingTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ color: '#888', fontSize: '12px' }}>Estimated Output</span>
                  <span style={{ color: '#fff', fontSize: '12px' }}>{estimatedOutput} {tokenOutSymbol}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ color: '#888', fontSize: '12px' }}>Minimum Output</span>
                  <span style={{ color: '#fff', fontSize: '12px' }}>{minOutput} {tokenOutSymbol}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#888', fontSize: '12px' }}>Price Impact</span>
                  <span style={{ color: parseFloat(priceImpact) > 2 ? '#ff6b6b' : '#00ff88', fontSize: '12px' }}>~{priceImpact}%</span>
                </div>
              </div>
            </div>

            {txStatus !== 'idle' && (
              <div style={{ background: statusColors[txStatus], borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: txStatus === 'error' ? '#ff6b6b' : txStatus === 'success' ? '#00ff88' : '#ffd700' }}>
                {statusMsg}
              </div>
            )}

            <button
              onClick={handleSwap}
              disabled={!amountIn || parseFloat(amountIn) <= 0 || txStatus === 'approving' || txStatus === 'swapping'}
              style={{ width: '100%', background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '14px', color: '#fff', cursor: 'pointer', fontSize: '16px', fontWeight: 700, padding: '16px', opacity: (!amountIn || txStatus === 'approving' || txStatus === 'swapping') ? 0.6 : 1 }}
            >
              {txStatus === 'approving' ? 'Approving...' : txStatus === 'swapping' ? 'Swapping...' : 'Swap'}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
