const { ethers } = require("ethers");
const fs = require("fs");

async function main() {
  console.log("━━━ Raw Ethers.js Deploy Test ━━━\n");

  // Setup
  const RPC = "https://rpc.testnet.arc.network";
  const PRIVATE_KEY = "0xed2e5d7f1dbe375f84188e9ed92502e944d89306b8e8d982254270f7b55ae631";
  
  const provider = new ethers.JsonRpcProvider(RPC);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log("Deployer:", wallet.address);
  
  // Check balance
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "USDC");
  
  // Get nonce
  const nonce = await provider.getTransactionCount(wallet.address);
  console.log("Nonce:", nonce);
  
  // Get gas price
  const feeData = await provider.getFeeData();
  console.log("Gas Price:", feeData.gasPrice?.toString(), "wei\n");

  // Read MockUSDC bytecode from Foundry build
  const artifact = JSON.parse(
    fs.readFileSync("./out/MockUSDC.sol/MockUSDC.json", "utf8")
  );
  const bytecode = artifact.bytecode.object;
  
  console.log("Bytecode length:", bytecode.length);
  console.log("\n━━━ Sending deployment transaction ━━━");

  // Deploy with manual transaction
  const tx = {
    from: wallet.address,
    data: bytecode,
    nonce: nonce,
    gasLimit: 2000000,
    gasPrice: feeData.gasPrice,
    chainId: 5042002,
  };

  console.log("TX prepared:", {
    nonce: tx.nonce,
    gasLimit: tx.gasLimit.toString(),
    gasPrice: tx.gasPrice?.toString(),
  });

  console.log("\nSending transaction...");
  const txResponse = await wallet.sendTransaction(tx);
  console.log("✅ TX sent! Hash:", txResponse.hash);
  
  console.log("\nWaiting for confirmation...");
  const receipt = await txResponse.wait();
  console.log("✅ Confirmed! Block:", receipt.blockNumber);
  console.log("✅ Contract deployed at:", receipt.contractAddress);
  
  console.log("\n━━━ SUCCESS ━━━");
  console.log("MockUSDC:", receipt.contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error.message);
    if (error.code) console.error("Code:", error.code);
    process.exit(1);
  });
