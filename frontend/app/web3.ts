import { createConfig, http } from 'wagmi'
import { defineChain } from 'viem'

// Define our local Anvil blockchain
export const anvil = defineChain({
  id: 31337,
  name: 'Anvil Local',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:8545'],
    },
  },
})

// Contract addresses from our deployment
export const CONTRACT_ADDRESSES = {
  NOFEESWAP: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
  NOFEESWAP_DELEGATEE: '0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9',
  TOKEN_A: '0xdc64a140aa3e981100a9beca4e685f962f0cf6c9',
  TOKEN_B: '0x5fc8d32690cc91d4c39d9d3abcbd16989f875707',
} as const

// Create wagmi config
export const config = createConfig({
  chains: [anvil],
  transports: {
    [anvil.id]: http('http://127.0.0.1:8545'),
  },
})
