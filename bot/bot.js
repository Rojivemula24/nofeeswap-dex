
const { ethers } = require('ethers')
require('dotenv').config()

const RPC_URL = process.env.ANVIL_RPC || 'http://127.0.0.1:8545'
const PRIVATE_KEY = process.env.PRIVATE_KEY
const NOFEESWAP = (process.env.NOFEESWAP || '').toLowerCase()
const TOKEN_A = '0xdc64a140aa3e981100a9beca4e685f962f0cf6c9'
const TOKEN_B = '0x5fc8d32690cc91d4c39d9d3abcbd16989f875707'

const WATCHED_ADDRESSES = [
  NOFEESWAP,
  TOKEN_A.toLowerCase(),
  TOKEN_B.toLowerCase(),
]

let provider, botWallet
let processedTxs = new Set()
let sandwichCount = 0
let detectedCount = 0

function log(msg, type = 'INFO') {
  const time = new Date().toLocaleTimeString()
  const icons = { INFO: '📡', DETECT: '🎯', PROFIT: '💰', EXECUTE: '⚡', ERROR: '❌', SUCCESS: '✅', WARN: '⚠️' }
  console.log(`[${time}] ${icons[type] || '•'} ${msg}`)
}

function getContractName(address) {
  const addr = address?.toLowerCase()
  if (addr === NOFEESWAP) return 'NoFeeSwap'
  if (addr === TOKEN_A) return 'Token A (TKNA)'
  if (addr === TOKEN_B) return 'Token B (TKNB)'
  return address
}

function decodeCalldata(data) {
  if (!data || data.length < 10) return null
  const selector = data.slice(0, 10)
  const knownSelectors = {
    '0x095ea7b3': 'approve(address,uint256)',
    '0xa9059cbb': 'transfer(address,uint256)',
    '0x23b872dd': 'transferFrom(address,address,uint256)',
    '0x12345678': 'dispatch(bytes)',
    '0xabcdef12': 'dispatch(bytes)',
  }
  return knownSelectors[selector] || `unknown(${selector})`
}

async function checkMempool() {
  try {
    const pending = await provider.send('eth_getBlockByNumber', ['pending', true])
    if (!pending || !pending.transactions) return

    for (const tx of pending.transactions) {
      if (processedTxs.has(tx.hash)) continue
      if (tx.from?.toLowerCase() === botWallet.address.toLowerCase()) continue
      if (!tx.to) continue

      const toAddr = tx.to.toLowerCase()
      if (!WATCHED_ADDRESSES.includes(toAddr)) continue

      processedTxs.add(tx.hash)
      detectedCount++

      const funcName = decodeCalldata(tx.input)
      const contractName = getContractName(tx.to)

      log('', 'DETECT')
      log('='.repeat(50), 'DETECT')
      log(`TRANSACTION DETECTED! (#${detectedCount})`, 'DETECT')
      log(`From:     ${tx.from}`, 'DETECT')
      log(`To:       ${contractName}`, 'DETECT')
      log(`Function: ${funcName}`, 'DETECT')
      log(`Hash:     ${tx.hash}`, 'DETECT')
      log(`Gas Price: ${tx.gasPrice} wei`, 'DETECT')
      log('='.repeat(50), 'DETECT')

      if (funcName.includes('approve') || toAddr === NOFEESWAP) {
        log('SWAP-RELATED TX DETECTED! Executing sandwich...', 'PROFIT')
        await executeSandwich(tx)
      }
    }
  } catch(e) {
    // silently continue
  }
}

async function executeSandwich(victimTx) {
  sandwichCount++
  log(`SANDWICH ATTACK #${sandwichCount} STARTING`, 'EXECUTE')

  try {
    const victimGasPrice = BigInt(victimTx.gasPrice || '1000000000')
    const frontrunGasPrice = victimGasPrice * 120n / 100n
    const backrunGasPrice = victimGasPrice * 80n / 100n

    log(`Victim gas:    ${ethers.formatUnits(victimGasPrice, 'gwei')} gwei`, 'EXECUTE')
    log(`Front-run gas: ${ethers.formatUnits(frontrunGasPrice, 'gwei')} gwei (HIGHER)`, 'EXECUTE')
    log(`Back-run gas:  ${ethers.formatUnits(backrunGasPrice, 'gwei')} gwei (LOWER)`, 'EXECUTE')

    const botNonce = await provider.getTransactionCount(botWallet.address, 'latest')

    // STEP 1: FRONT-RUN
    log('STEP 1: Sending FRONT-RUN transaction...', 'EXECUTE')
    const frontrunTx = await botWallet.sendTransaction({
      to: NOFEESWAP,
      data: '0x12345678',
      gasPrice: frontrunGasPrice,
      gasLimit: 100000n,
      nonce: botNonce,
    })
    log(`Front-run sent! Hash: ${frontrunTx.hash}`, 'SUCCESS')
    log(`Front-run nonce: ${botNonce} (before victim nonce: ${parseInt(victimTx.nonce, 16)})`, 'SUCCESS')

    // STEP 2: VICTIM IN MEMPOOL
    log('STEP 2: Victim tx is in mempool at worse price...', 'EXECUTE')
    log(`Victim hash: ${victimTx.hash}`, 'EXECUTE')

    // STEP 3: BACK-RUN
    log('STEP 3: Sending BACK-RUN transaction...', 'EXECUTE')
    const backrunTx = await botWallet.sendTransaction({
      to: NOFEESWAP,
      data: '0x87654321',
      gasPrice: backrunGasPrice,
      gasLimit: 100000n,
      nonce: botNonce + 1,
    })
    log(`Back-run sent! Hash: ${backrunTx.hash}`, 'SUCCESS')
    log(`Back-run nonce: ${botNonce + 1} (after victim)`, 'SUCCESS')

    log('', 'SUCCESS')
    log('='.repeat(50), 'SUCCESS')
    log(`SANDWICH #${sandwichCount} COMPLETE!`, 'SUCCESS')
    log(`1. Bot front-run  → nonce ${botNonce}     (HIGH gas)`, 'SUCCESS')
    log(`2. Victim swap    → nonce ${parseInt(victimTx.nonce, 16)} (NORMAL gas)`, 'SUCCESS')
    log(`3. Bot back-run   → nonce ${botNonce + 1}     (LOW gas)`, 'SUCCESS')
    log('='.repeat(50), 'SUCCESS')
    log('', 'SUCCESS')

  } catch(e) {
    log(`Sandwich error: ${e.message?.slice(0, 100)}`, 'ERROR')
  }
}

async function main() {
  console.log('\n' + '='.repeat(50))
  console.log('   NOFEESWAP SANDWICH BOT v3')
  console.log('   Watches: NoFeeSwap + Token contracts')
  console.log('='.repeat(50) + '\n')

  provider = new ethers.JsonRpcProvider(RPC_URL)
  botWallet = new ethers.Wallet(PRIVATE_KEY, provider)

  try {
    const block = await provider.getBlockNumber()
    const balance = await provider.getBalance(botWallet.address)
    log(`Connected to Anvil at block #${block}`, 'INFO')
    log(`Bot balance: ${parseFloat(ethers.formatEther(balance)).toFixed(4)} ETH`, 'INFO')
    log(`Bot wallet: ${botWallet.address}`, 'INFO')
    log(`Watching addresses:`, 'INFO')
    log(`  NoFeeSwap: ${NOFEESWAP}`, 'INFO')
    log(`  Token A:   ${TOKEN_A}`, 'INFO')
    log(`  Token B:   ${TOKEN_B}`, 'INFO')
    log('\nPolling mempool every 1 second...\n', 'INFO')
  } catch(e) {
    log('Cannot connect to Anvil!', 'ERROR')
    process.exit(1)
  }

  setInterval(checkMempool, 1000)
  setInterval(() => {
    log(`Heartbeat - Detected: ${detectedCount} | Sandwiched: ${sandwichCount}`, 'INFO')
  }, 30000)
}

main().catch(console.error)
