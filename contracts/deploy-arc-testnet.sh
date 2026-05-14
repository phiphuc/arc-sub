#!/bin/bash
# ArcSub — Deploy to Arc Testnet
# Usage: ./deploy-arc-testnet.sh <YOUR_PRIVATE_KEY>
#
# PREREQUISITES:
# 1. Get USDC testnet from https://faucet.circle.com/ (select Arc Testnet)
# 2. Have Foundry installed (forge, cast)

set -e

if [ -z "$1" ]; then
  echo "❌ Usage: ./deploy-arc-testnet.sh <PRIVATE_KEY>"
  echo ""
  echo "Steps:"
  echo "  1. Go to https://faucet.circle.com/"
  echo "  2. Select 'Arc Testnet' network"
  echo "  3. Paste your wallet address"
  echo "  4. Wait for USDC to arrive"
  echo "  5. Run: ./deploy-arc-testnet.sh 0xYOUR_PRIVATE_KEY"
  exit 1
fi

PRIVATE_KEY=$1
RPC="https://rpc.testnet.arc.network"
CONTRACTS_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "╔══════════════════════════════════════════════╗"
echo "║     ArcSub — Deploy to Arc Testnet           ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Get deployer address
DEPLOYER=$(cast wallet address --private-key $PRIVATE_KEY 2>/dev/null)
echo "📋 Deployer: $DEPLOYER"
echo "🌐 RPC:      $RPC"
echo "🔗 Chain ID: 5042002"
echo ""

# Check balance
echo "━━━ Checking balance ━━━"
BAL=$(cast balance $DEPLOYER --rpc-url $RPC 2>/dev/null || echo "0")
echo "   Balance: $BAL wei"
echo ""

# Deploy MockUSDC
echo "━━━ Step 1: Deploying MockUSDC ━━━"
USDC_RESULT=$(cd $CONTRACTS_DIR && forge create src/MockUSDC.sol:MockUSDC \
  --rpc-url $RPC \
  --private-key $PRIVATE_KEY \
  --json 2>&1)
USDC_ADDR=$(echo $USDC_RESULT | jq -r '.deployedTo // empty')

if [ -z "$USDC_ADDR" ]; then
  echo "❌ MockUSDC deploy failed!"
  echo "$USDC_RESULT"
  exit 1
fi
echo "   ✅ MockUSDC: $USDC_ADDR"
echo ""

# Deploy ArcSub with USDC address
echo "━━━ Step 2: Deploying ArcSub ━━━"
ARCSUB_RESULT=$(cd $CONTRACTS_DIR && MIN_INTERVAL=60 forge script script/DeployArcSub.s.sol:DeployArcSub \
  --rpc-url $RPC \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --json 2>&1)
# Parse ArcSub address from broadcast
ARCSUB_ADDR=$(cd $CONTRACTS_DIR && cat broadcast/DeployArcSub.s.sol/5042002/run-latest.json 2>/dev/null | jq -r '.transactions[0].contractAddress // empty')

if [ -z "$ARCSUB_ADDR" ]; then
  # Fallback: deploy with forge create
  echo "   Script deploy failed, using forge create..."
  ARCSUB_RESULT2=$(cd $CONTRACTS_DIR && forge create src/ArcSub.sol:ArcSub \
    --constructor-args 60 \
    --rpc-url $RPC \
    --private-key $PRIVATE_KEY \
    --json 2>&1)
  ARCSUB_ADDR=$(echo $ARCSUB_RESULT2 | jq -r '.deployedTo // empty')
fi

if [ -z "$ARCSUB_ADDR" ]; then
  echo "❌ ArcSub deploy failed!"
  echo "$ARCSUB_RESULT"
  exit 1
fi
echo "   ✅ ArcSub: $ARCSUB_ADDR"
echo ""

# Mint test USDC
echo "━━━ Step 3: Minting 10,000 USDC to deployer ━━━"
cast send $USDC_ADDR "mint(address,uint256)" $DEPLOYER 10000000000 \
  --rpc-url $RPC --private-key $PRIVATE_KEY 2>&1 | grep -E "status"
echo "   ✅ Minted 10,000 USDC"
echo ""

# Create demo plan
echo "━━━ Step 4: Creating demo plan ━━━"
cast send $ARCSUB_ADDR "createPlan(string,address,uint256,uint256)" \
  "Pro API Access" $USDC_ADDR 10000000 2592000 \
  --rpc-url $RPC --private-key $PRIVATE_KEY 2>&1 | grep -E "status"
echo "   ✅ Plan created: Pro API Access — 10 USDC / 30 days"
echo ""

# Summary
echo "╔══════════════════════════════════════════════╗"
echo "║              DEPLOY COMPLETE ✅               ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
echo "📋 Contracts:"
echo "   ArcSub:   $ARCSUB_ADDR"
echo "   MockUSDC: $USDC_ADDR"
echo ""
echo "🌐 Explorer:"
echo "   ArcSub:   https://testnet.arcscan.app/address/$ARCSUB_ADDR"
echo "   MockUSDC: https://testnet.arcscan.app/address/$USDC_ADDR"
echo ""
echo "📝 Update web/src/lib/contracts.ts with:"
echo "   export const CONTRACTS = {"
echo "     arcSub: \"$ARCSUB_ADDR\" as \`0x\${string}\`,"
echo "     usdc: \"$USDC_ADDR\" as \`0x\${string}\`,"
echo "   };"
echo ""
echo "🚀 Then run: cd ../web && npm run dev"
