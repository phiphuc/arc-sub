const hre = require("hardhat");

async function main() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  ArcSub — Hardhat Deploy to Arc Testnet");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "USDC");
  console.log("");

  // Deploy MockUSDC
  console.log("━━━ Step 1: Deploying MockUSDC ━━━");
  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const usdc = await MockUSDC.deploy();
  await usdc.waitForDeployment();
  const usdcAddress = await usdc.getAddress();
  console.log("✅ MockUSDC deployed:", usdcAddress);
  console.log("");

  // Deploy ArcSub
  console.log("━━━ Step 2: Deploying ArcSub ━━━");
  const ArcSub = await hre.ethers.getContractFactory("ArcSub");
  const arcSub = await ArcSub.deploy(60); // minInterval = 60 seconds
  await arcSub.waitForDeployment();
  const arcSubAddress = await arcSub.getAddress();
  console.log("✅ ArcSub deployed:", arcSubAddress);
  console.log("");

  // Mint test USDC
  console.log("━━━ Step 3: Minting 10,000 USDC ━━━");
  const mintTx = await usdc.mint(deployer.address, "10000000000"); // 10,000 USDC (6 decimals)
  await mintTx.wait();
  console.log("✅ Minted 10,000 USDC to deployer");
  console.log("");

  // Create demo plan
  console.log("━━━ Step 4: Creating demo plan ━━━");
  const createPlanTx = await arcSub.createPlan(
    "Pro API Access",
    usdcAddress,
    "10000000", // 10 USDC
    2592000 // 30 days
  );
  await createPlanTx.wait();
  console.log("✅ Plan created: Pro API Access — 10 USDC / 30 days");
  console.log("");

  // Summary
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("           DEPLOYMENT COMPLETE ✅");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("");
  console.log("📋 Contract Addresses:");
  console.log("   ArcSub:   ", arcSubAddress);
  console.log("   MockUSDC: ", usdcAddress);
  console.log("");
  console.log("🌐 Explorer:");
  console.log("   ArcSub:   ", `https://testnet.arcscan.app/address/${arcSubAddress}`);
  console.log("   MockUSDC: ", `https://testnet.arcscan.app/address/${usdcAddress}`);
  console.log("");
  console.log("📝 Update web/src/lib/contracts.ts:");
  console.log("   export const CONTRACTS = {");
  console.log(`     arcSub: "${arcSubAddress}" as \`0x\${string}\`,`);
  console.log(`     usdc: "${usdcAddress}" as \`0x\${string}\`,`);
  console.log("   };");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
