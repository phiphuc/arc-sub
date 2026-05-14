# ArcSub — Deployment Guide

## Prerequisites

- [Foundry](https://book.getfoundry.sh/getting-started/installation) installed
- Arc testnet ETH for gas (get from faucet)
- Private key of deployer wallet

## 1. Contract Deployment

### Local (Anvil) — for testing

```bash
# Terminal 1: Start local chain
anvil

# Terminal 2: Deploy
cd contracts
forge script script/DeployArcSub.s.sol:DeployArcSub \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --broadcast

# Deploy MockUSDC for testing
forge create src/MockUSDC.sol:MockUSDC \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Arc Testnet

```bash
cd contracts

# Create .env (NEVER commit this!)
echo "PRIVATE_KEY=your_private_key_here" > .env
echo "ARC_TESTNET_RPC_URL=https://testnet-rpc.arc.io" >> .env

# Deploy with 60s min interval for demo
source .env
MIN_INTERVAL=60 forge script script/DeployArcSub.s.sol:DeployArcSub \
  --rpc-url $ARC_TESTNET_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast
```

## 2. Frontend Setup

After deployment, update contract addresses:

```bash
# Edit web/src/lib/contracts.ts with deployed addresses
```

```typescript
export const CONTRACTS = {
  arcSub: "0x_DEPLOYED_ARCSUB_ADDRESS",
  usdc: "0x_DEPLOYED_OR_TESTNET_USDC_ADDRESS",
} as const;
```

### Run frontend

```bash
cd web
npm install
npm run dev    # Development
npm run build  # Production build
npm start      # Production server
```

## 3. Security Notes

- **NEVER commit .env or private keys**
- Add `.env` to `.gitignore`
- For demo, use test wallets only
- Frontend recommends limited USDC allowance
