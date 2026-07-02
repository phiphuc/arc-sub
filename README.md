# ArcSub — USDC Subscription Manager

> A Web3 learning project exploring recurring payments on Arc Network using USDC and smart contracts.

**Live Demo:** https://web-iota-ten-84.vercel.app

---

## About This Project

ArcSub is an educational project built to learn and demonstrate:

- **Smart contract development** with Solidity and Foundry
- **Web3 frontend** integration using Next.js, Wagmi, and RainbowKit
- **Arc Network features** including USDC gas and sub-second finality
- **Subscription payment patterns** on blockchain

This project implements a complete subscription management system where merchants can create plans and users can subscribe using USDC.

---

## Why Arc Network?

| Feature | Benefit |
|---------|---------|
| **USDC gas** | Pay transaction fees in USDC instead of ETH — simpler UX |
| **Sub-second finality** | Fast confirmations for better user experience |
| **EVM compatible** | Use familiar Solidity, Foundry, and Web3 tools |
| **Programmable money** | Build payment primitives directly on-chain |

---

## Features

### For Merchants
- ✅ Create subscription plans (name, price, interval)
- ✅ View all subscribers
- ✅ Charge subscriptions when due
- ✅ Track revenue and active subscriptions
- ✅ Deactivate plans

### For Users
- ✅ Browse available subscription plans
- ✅ Subscribe with one-time USDC approval
- ✅ View all active subscriptions
- ✅ Cancel subscriptions anytime
- ✅ Track next payment dates

### Technical Features
- ✅ ERC20 token support (USDC)
- ✅ On-chain events for all actions
- ✅ Comprehensive test suite (23/23 tests passing)
- ✅ Light theme UI
- ✅ Wallet connection via RainbowKit

---

## Tech Stack

### Smart Contracts
- **Language:** Solidity ^0.8.20
- **Framework:** Foundry
- **Testing:** Forge (23 test cases)
- **Network:** Arc Testnet (Chain ID: 5042002)

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Web3:** Wagmi + Viem
- **Wallet:** RainbowKit
- **Styling:** Tailwind CSS
- **Hosting:** Vercel

---

## Project Structure

```
arcsub/
├── contracts/              # Smart contracts
│   ├── src/
│   │   ├── ArcSub.sol     # Main subscription contract
│   │   └── MockUSDC.sol   # Test USDC token
│   ├── test/
│   │   └── ArcSub.t.sol   # Comprehensive tests
│   └── script/
│       └── DeployArcSub.s.sol
├── web/                    # Next.js frontend
│   ├── src/
│   │   ├── app/           # Pages (landing, merchant, subscribe, dashboard)
│   │   ├── components/    # React components
│   │   └── lib/           # Web3 config, ABIs, chains
│   └── public/
└── plans/                  # Documentation
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Foundry
- Git

### 1. Clone Repository

```bash
git clone <repository-url>
cd arcsub
```

### 2. Install Dependencies

**Contracts:**
```bash
cd contracts
forge install
```

**Frontend:**
```bash
cd web
npm install
```

### 3. Run Tests

```bash
cd contracts
forge test -vv
```

Expected output: `23/23 tests passing`

### 4. Deploy Contracts (Local)

**Start Anvil:**
```bash
anvil
```

**Deploy:**
```bash
cd contracts
forge script script/DeployArcSub.s.sol --rpc-url http://127.0.0.1:8545 --broadcast --private-key <your-private-key>
```

### 5. Run Frontend

**Update contract addresses in `web/src/lib/contracts.ts`**

**Start dev server:**
```bash
cd web
npm run dev
```

Open http://localhost:3000

---

## Deployed Contracts (Arc Testnet)

| Contract | Address |
|----------|---------|
| MockUSDC | `0x6356cA47aaD680f74BA3564dfdA002e758922E09` |
| ArcSub | `0x7a11436A606b50F892856A39C81b504cD3CE84D4` |

**Network:** Arc Testnet (Chain ID: 5042002)  
**RPC:** https://rpc.testnet.arc.network  
**Explorer:** https://testnet.arcscan.app/

---

## How It Works

### 1. Merchant Creates Plan

```solidity
createPlan(
    string memory name,      // "Pro API Access"
    address token,           // USDC address
    uint256 price,           // 10 USDC (10_000000)
    uint256 interval         // 30 days (2592000 seconds)
)
```

### 2. User Subscribes

```solidity
// Step 1: Approve USDC spending
USDC.approve(arcSubAddress, price)

// Step 2: Subscribe to plan
subscribe(planId)
```

### 3. Merchant Charges Subscription

```solidity
charge(subscriberAddress, planId)
```

Contract checks:
- Subscription is active
- Payment is due (current time >= nextPaymentAt)
- User has sufficient USDC balance
- Transfers USDC from user to merchant
- Updates nextPaymentAt

### 4. User Cancels

```solidity
cancel(planId)
```

---

## Contract API

### Write Functions

```solidity
// Merchant functions
createPlan(string name, address token, uint256 price, uint256 interval) → uint256 planId
deactivatePlan(uint256 planId)
charge(address subscriber, uint256 planId)

// User functions
subscribe(uint256 planId)
cancel(uint256 planId)
```

### View Functions

```solidity
plans(uint256 planId) → Plan
subscriptions(address user, uint256 planId) → Subscription
getMerchantPlans(address merchant) → uint256[]
getUserSubscribedPlans(address user) → uint256[]
getPlanSubscribers(uint256 planId) → address[]
```

### Events

```solidity
event PlanCreated(uint256 indexed planId, address indexed merchant, address indexed token, uint256 price, uint256 interval, string name)
event Subscribed(uint256 indexed planId, address indexed subscriber, uint256 nextPaymentAt)
event SubscriptionCharged(uint256 indexed planId, address indexed subscriber, address indexed merchant, uint256 amount, uint256 nextPaymentAt)
event SubscriptionCancelled(uint256 indexed planId, address indexed subscriber)
event PlanDeactivated(uint256 indexed planId)
```

---

## Testing

The project includes comprehensive tests covering:

- ✅ Plan creation and deactivation
- ✅ Subscription lifecycle (subscribe, charge, cancel)
- ✅ Payment validation and transfers
- ✅ Access control (only merchant can charge)
- ✅ Edge cases (insufficient balance, inactive plans, etc.)
- ✅ Event emissions

**Run tests:**
```bash
cd contracts
forge test -vv
```

---

## Learning Resources

### Arc Network
- **Docs:** https://docs.arc.network
- **Testnet Faucet:** https://faucet.circle.com/
- **Explorer:** https://testnet.arcscan.app/

### Development Tools
- **Foundry:** https://book.getfoundry.sh/
- **Wagmi:** https://wagmi.sh/
- **RainbowKit:** https://www.rainbowkit.com/
- **Next.js:** https://nextjs.org/

---

## Future Enhancements

### Phase 2: Automation
- [ ] Keeper bot for automatic charging
- [ ] Webhook notifications
- [ ] Grace period and retry logic

### Phase 3: Advanced Features
- [ ] Multi-token support (EURC, other stablecoins)
- [ ] Tiered pricing plans
- [ ] Trial periods
- [ ] Analytics dashboard
- [ ] Subscription NFTs

### Phase 4: AI Integration
- [ ] Agent SDK for programmatic subscriptions
- [ ] Autonomous payment management
- [ ] Budget policies and spending limits

---

## Contributing

This is a learning project. Feel free to:

- Report issues
- Suggest improvements
- Submit pull requests
- Fork and experiment

---

## License

MIT License — see LICENSE file for details

---

## Acknowledgments

Built as a Web3 learning project exploring:
- Smart contract patterns for recurring payments
- Arc Network's USDC-native features
- Modern Web3 frontend development
- Foundry testing best practices

---

**Status:** ✅ MVP Complete  
**Last Updated:** 2026-05-15

---

## Recent Updates (July 2026)

- Contract verified on Arc testnet explorer
- Documentation updated with latest deployment info
- Tested with current Arc RPC endpoint
- Last verified: 2026-07-02
