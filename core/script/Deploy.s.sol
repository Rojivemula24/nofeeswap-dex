// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Script.sol";
import "../contracts/Nofeeswap.sol";
import "../contracts/NofeeswapDelegatee.sol";
import "../contracts/StorageAccess.sol";
import "../contracts/TransientAccess.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerKey = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
        address deployer = vm.addr(deployerKey);

        vm.startBroadcast(deployerKey);

        // Step 1: Deploy StorageAccess
        StorageAccess storageAccess = new StorageAccess();
        console.log("StorageAccess:", address(storageAccess));

        // Step 2: Deploy TransientAccess
        TransientAccess transientAccess = new TransientAccess();
        console.log("TransientAccess:", address(transientAccess));

        // Step 3: Deploy Nofeeswap first (with zero address placeholder for delegatee)
        // We use deployer as admin
        Nofeeswap nofeeswap = new Nofeeswap(address(0), deployer);
        console.log("Nofeeswap:", address(nofeeswap));

        // Step 4: Deploy NofeeswapDelegatee (needs nofeeswap address)
        NofeeswapDelegatee delegatee = new NofeeswapDelegatee(address(nofeeswap));
        console.log("NofeeswapDelegatee:", address(delegatee));

        vm.stopBroadcast();

        console.log("========== DEPLOYMENT SUMMARY ==========");
        console.log("Deployer:          ", deployer);
        console.log("StorageAccess:     ", address(storageAccess));
        console.log("TransientAccess:   ", address(transientAccess));
        console.log("Nofeeswap:         ", address(nofeeswap));
        console.log("NofeeswapDelegatee:", address(delegatee));
        console.log("=========================================");
    }
}
