'use client'

import { useAccount, useConnect, useDisconnect, useBalance } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { useEffect, useState } from 'react'

export function WalletConnect() {
  const [mounted, setMounted] = useState(false)
  const { address, isConnected } = useAccount()
  const { connect, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { data: balance } = useBalance({ address })

  useEffect(() => { setMounted(true) }, [])

  if (!mounted) return null

  if (isConnected && address) {
    const ethBalance = balance ? parseFloat(balance.formatted).toFixed(4) : '0.0000'
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#1a1a2e', border: '1px solid #16213e', borderRadius: '12px', padding: '10px 16px' }}>
        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#00ff88' }} />
        <div>
          <div style={{ color: '#fff', fontSize: '14px', fontWeight: 500 }}>{address.slice(0, 6)}...{address.slice(-4)}</div>
          <div style={{ color: '#888', fontSize: '12px' }}>{ethBalance} ETH</div>
        </div>
        <button onClick={() => disconnect()} style={{ background: 'transparent', border: '1px solid #333', borderRadius: '8px', color: '#888', cursor: 'pointer', fontSize: '12px', padding: '4px 10px' }}>
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <button onClick={() => connect({ connector: injected() })} disabled={isPending} style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '12px', color: '#fff', cursor: 'pointer', fontSize: '15px', fontWeight: 600, padding: '12px 24px', opacity: isPending ? 0.7 : 1 }}>
      {isPending ? 'Connecting...' : 'Connect MetaMask'}
    </button>
  )
}
