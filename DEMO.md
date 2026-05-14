# ArcSub — Demo Guide

## Quick Local Demo (Anvil)

### Step 1: Start local blockchain

```bash
anvil
```

This gives you 10 test accounts with 10000 ETH each.

### Step 2: Deploy contracts

```bash
cd contracts

# Deploy ArcSub with 60-second interval for demo
MIN_INTERVAL=60 forge script script/DeployArcSub.s.sol:DeployArcSub \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --broadcast

# Deploy MockUSDC
forge create src/MockUSDC.sol:MockUSDC \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Note the deployed addresses from output.

### Step 3: Update frontend config

Edit `web/src/lib/contracts.ts` with deployed addresses.

### Step 4: Mint test USDC to user

```bash
# Mint 1000 USDC to user address
cast send <USDC_ADDRESS> "mint(address,uint256)" <USER_ADDRESS> 1000000000 \
  --rpc-url http://127.0.0.1:8545 \
  --private-key <DEPLOYER_KEY>
```

### Step 5: Start frontend

```bash
cd web
npm run dev
```

Open http://localhost:3000

---

## Demo Flow

### As Merchant (Account 1)

1. Connect wallet → Merchant Dashboard
2. Create Plan: "Pro API Plan", 10 USDC, 0.001 days (~86 seconds)
3. See plan appear in "Your Plans"

### As User (Account 2)

1. Switch wallet to Account 2
2. Go to "Browse Plans"
3. Click "Approve USDC" → confirm tx
4. Click "Subscribe — 10 USDC" → confirm tx
5. Go to "My Subscriptions" → see active subscription

### Charge (As Merchant)

1. Switch back to Account 1
2. Go to Merchant Dashboard → Show Subscribers
3. Wait until "Charge Now" button activates (after interval)
4. Click "Charge Now" → confirm tx
5. See payment count increment

### Cancel (As User)

1. Switch to Account 2
2. Go to "My Subscriptions"
3. Click "Cancel Subscription" → confirm tx
4. Status changes to "Cancelled"

---

## Screenshots Checklist

- [ ] Landing page
- [ ] Create plan form
- [ ] Plans list (Browse)
- [ ] Subscribe flow (Approve → Subscribe)
- [ ] Merchant dashboard with subscribers
- [ ] Charge success
- [ ] User subscription dashboard
- [ ] Cancel confirmation
