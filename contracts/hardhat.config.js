require("@nomicfoundation/hardhat-ethers");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    arcTestnet: {
      url: "https://rpc.testnet.arc.network",
      chainId: 5042002,
      accounts: ["0xed2e5d7f1dbe375f84188e9ed92502e944d89306b8e8d982254270f7b55ae631"],
      gasPrice: 25000000000, // 25 Gwei
    },
  },
};
