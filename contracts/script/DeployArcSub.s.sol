// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/ArcSub.sol";

contract DeployArcSub is Script {
    function run() external returns (ArcSub) {
        uint256 minInterval = vm.envOr("MIN_INTERVAL", uint256(1 days));
        vm.startBroadcast();
        ArcSub arcSub = new ArcSub(minInterval);
        vm.stopBroadcast();
        return arcSub;
    }
}
