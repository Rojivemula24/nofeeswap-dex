# NoFeeSwap DEX Assignment

Complete NoFeeSwap DEX implementation with frontend and sandwich bot.

## Quick Start

### 1. Start Anvil
anvil --chain-id 31337

### 2. Deploy Contracts
cd core
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
forge script script/DeployTokens.s.sol --rpc-url http://127.0.0.1:8545 --broadcast

### 3. Start Frontend
cd frontend && npm install && npm run dev

### 4. Start Bot
cd bot && node bot.js

### 5. Run Sandwich Simulation
cd bot && node simulate.js

## Transparency Statement
- Contract deployment: Complete
- Frontend dApp: Complete
- Sandwich bot simulation: Complete
- Live mempool detection: Partial
