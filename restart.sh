#!/bin/bash
echo "Starting fresh deployment..."
cd ~/nofeeswap-project/core

echo "Step 1: Deploying core contracts..."
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast --silent

echo "Step 2: Deploying tokens..."
forge script script/DeployTokens.s.sol --rpc-url http://127.0.0.1:8545 --broadcast --silent

echo ""
echo "All contracts deployed! Ready to work."
