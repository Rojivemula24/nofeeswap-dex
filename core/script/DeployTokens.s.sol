// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Script.sol";
import "../contracts/helpers/ERC20FixedSupply.sol";

contract DeployTokens is Script {
    function run() external {
        uint256 deployerKey = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
        address deployer = vm.addr(deployerKey);

        vm.startBroadcast(deployerKey);

        ERC20FixedSupply tokenA = new ERC20FixedSupply(
            "Token A",
            "TKNA",
            2**120,
            deployer
        );
        console.log("TokenA:", address(tokenA));

        ERC20FixedSupply tokenB = new ERC20FixedSupply(
            "Token B",
            "TKNB",
            2**120,
            deployer
        );
        console.log("TokenB:", address(tokenB));

        vm.stopBroadcast();

        console.log("===== TOKEN SUMMARY =====");
        console.log("TokenA (TKNA):", address(tokenA));
        console.log("TokenB (TKNB):", address(tokenB));
        console.log("Owner:        ", deployer);
        console.log("=========================");
    }
}
