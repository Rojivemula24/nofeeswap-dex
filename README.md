# NoFeeSwap DEX Assignment

Complete implementation of NoFeeSwap DEX protocol.

## What Was Built
- Local deployment of NoFeeSwap contracts on Anvil
- Next.js frontend with MetaMask wallet integration  
- Swap, Pool, and Liquidity management interfaces
- Sandwich attack bot with mempool monitoring

## Quick Start

### 1. Start Anvil
anvil --chain-id 31337

### 2. Deploy Contracts
cd core
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
forge script script/DeployTokens.s.sol --rpc-url http://127.0.0.1:8545 --broadcast

### 3. Start Frontend
cd frontend
npm install
npm run dev

### 4. Start Bot
cd bot
node bot.js

### 5. Run Sandwich Simulation
cd bot
node simulate.js

## Transparency Statement

### Completed
- Contract deployment on local Anvil
- MetaMask wallet connection
- Swap UI with slippage tolerance and price impact
- Pool initialization interface
- Add/Remove liquidity interface
- Sandwich bot simulation with correct tx ordering

### Partially Complete
- Operator contract — used delegatee directly
- Graphical kernel — used mock implementation

### Known Limitations
- Requires manual token transfer to test wallet
- Live mempool detection requires no-mining mode
