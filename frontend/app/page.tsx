'use client'

import { WalletConnect } from './components/WalletConnect'
import { useAccount } from 'wagmi'
import { useEffect, useState } from 'react'

export default function Home() {
  const { isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const menuItems = [
    { title: 'Create Pool', emoji: '🏊', desc: 'Initialize a new liquidity pool', href: '/pool' },
    { title: 'Manage Liquidity', emoji: '💧', desc: 'Add or remove liquidity', href: '/liquidity' },
    { title: 'Swap Tokens', emoji: '🔄', desc: 'Trade between TKNA and TKNB', href: '/swap' },
  ]

  return (
    <main style={{ minHeight: '100vh', background: '#0d0d1a', color: '#fff', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderBottom: '1px solid #1a1a2e' }}>
        <div style={{ fontSize: '22px', fontWeight: 700, color: '#667eea' }}>NoFeeSwap DEX</div>
        <WalletConnect />
      </header>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 80px)', gap: '24px', padding: '40px' }}>
        {!mounted ? (
          <div style={{ color: '#888', fontSize: '18px' }}>Loading...</div>
        ) : !isConnected ? (
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '48px', fontWeight: 700, marginBottom: '16px' }}>
              Welcome to <span style={{ color: '#667eea' }}>NoFeeSwap</span>
            </h1>
            <p style={{ color: '#888', fontSize: '18px', marginBottom: '32px' }}>
              Connect your MetaMask wallet to start trading
            </p>
            <WalletConnect />
          </div>
        ) : (
          <div style={{ textAlign: 'center', width: '100%', maxWidth: '700px' }}>
            <h1 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '8px' }}>Wallet Connected</h1>
            <p style={{ color: '#888', fontSize: '16px', marginBottom: '32px' }}>Choose what you want to do:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              {menuItems.map((item) => (
                <a key={item.title} href={item.href} style={{ background: '#1a1a2e', border: '1px solid #16213e', borderRadius: '16px', padding: '24px', textDecoration: 'none', color: '#fff', display: 'block' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>{item.emoji}</div>
                  <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>{item.title}</div>
                  <div style={{ fontSize: '13px', color: '#888' }}>{item.desc}</div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
