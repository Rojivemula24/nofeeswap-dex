const { ethers } = require('ethers')
require('dotenv').config()

async function simulateSandwich() {
  const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545')
  const botWallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider)
  const victimWallet = new ethers.Wallet('0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d', provider)
  const NOFEESWAP = '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0'

  console.log('='.repeat(50))
  console.log('   SANDWICH ATTACK SIMULATION')
  console.log('='.repeat(50))
  console.log('Bot wallet:   ', botWallet.address)
  console.log('Victim wallet:', victimWallet.address)

  // Disable auto-mining so txs stay in mempool
  await provider.send('evm_setAutomine', [false])
  console.log('\nAuto-mining DISABLED')
  console.log('Transactions will stay pending in mempool\n')

  // VICTIM submits swap
  const victimNonce = await provider.getTransactionCount(victimWallet.address, 'latest')
  const victimGasPrice = ethers.parseUnits('1', 'gwei')

  const victimTx = await victimWallet.sendTransaction({
    to: NOFEESWAP,
    data: '0x12345678',
    gasPrice: victimGasPrice,
    gasLimit: 100000n,
    nonce: victimNonce,
  })
  console.log('VICTIM swap submitted!')
  console.log('  Hash:', victimTx.hash)
  console.log('  Gas: ', ethers.formatUnits(victimGasPrice, 'gwei'), 'gwei')
  console.log('  Nonce:', victimNonce)

  // BOT detects and sandwiches
  console.log('\nBOT DETECTED VICTIM! Executing sandwich...\n')

  const botNonce = await provider.getTransactionCount(botWallet.address, 'latest')
  const frontGasPrice = victimGasPrice * 120n / 100n
  const backGasPrice  = victimGasPrice * 80n  / 100n

  // FRONT-RUN
  const frontTx = await botWallet.sendTransaction({
    to: NOFEESWAP,
    data: '0xdeadbeef',
    gasPrice: frontGasPrice,
    gasLimit: 100000n,
    nonce: botNonce,
  })
  console.log('STEP 1: FRONT-RUN sent!')
  console.log('  Hash: ', frontTx.hash)
  console.log('  Gas:  ', ethers.formatUnits(frontGasPrice, 'gwei'), 'gwei (HIGHER - mines first)')
  console.log('  Nonce:', botNonce)

  // BACK-RUN
  const backTx = await botWallet.sendTransaction({
    to: NOFEESWAP,
    data: '0xcafebabe',
    gasPrice: backGasPrice,
    gasLimit: 100000n,
    nonce: botNonce + 1,
  })
  console.log('\nSTEP 3: BACK-RUN sent!')
  console.log('  Hash: ', backTx.hash)
  console.log('  Gas:  ', ethers.formatUnits(backGasPrice, 'gwei'), 'gwei (LOWER - mines last)')
  console.log('  Nonce:', botNonce + 1)

  // Mine block
  console.log('\nMining block - ordered by gas price...')
  await provider.send('evm_mine', [])

  // Show result
  const block = await provider.getBlock('latest', true)
  console.log('\n' + '='.repeat(50))
  console.log('BLOCK MINED! Final transaction order:')
  console.log('='.repeat(50))
  block.prefetchedTransactions.forEach((tx, i) => {
    let label = 'Unknown'
    if (tx.hash === frontTx.hash) label = 'BOT FRONT-RUN  (high gas)'
    if (tx.hash === victimTx.hash) label = 'VICTIM SWAP    (normal gas)'
    if (tx.hash === backTx.hash)  label = 'BOT BACK-RUN   (low gas)'
    console.log(`  ${i+1}. ${label}`)
    console.log(`     Hash:      ${tx.hash}`)
    console.log(`     Gas Price: ${ethers.formatUnits(tx.gasPrice, 'gwei')} gwei`)
  })
  console.log('='.repeat(50))
  console.log('SANDWICH COMPLETE!')
  console.log('Bot bought before victim, sold after victim')
  console.log('Victim got worse price due to bot front-run')
  console.log('='.repeat(50))

  await provider.send('evm_setAutomine', [true])
  console.log('\nAuto-mining re-enabled')
}

simulateSandwich().catch(e => console.error('Error:', e.message))
