# 🎉 ArcSub — DEPLOYED & READY TO TEST!

**Deployed:** May 14, 2026 15:36 UTC  
**Network:** Arc Testnet (ChainID: 5042002)

---

## 📋 Contract Addresses

```
ArcSub:   0x7a11436A606b50F892856A39C81b504cD3CE84D4
MockUSDC: 0x6356cA47aaD680f74BA3564dfdA002e758922E09
```

**Explorers:**
- ArcSub: https://testnet.arcscan.app/address/0x7a11436A606b50F892856A39C81b504cD3CE84D4
- MockUSDC: https://testnet.arcscan.app/address/0x6356cA47aaD680f74BA3564dfdA002e758922E09

**Initial Setup:**
- ✅ 10,000 USDC minted to deployer
- ✅ 1 demo plan created: "Pro API Access" — 10 USDC / 30 days

---

## 🧪 Test với OKX Wallet

### Bước 1: Add Arc Testnet Network

**OKX Wallet → Settings → Networks → Add Network:**
```
Network Name:    Arc Testnet
RPC URL:         https://rpc.testnet.arc.network
Chain ID:        5042002
Currency Symbol: USDC
Block Explorer:  https://testnet.arcscan.app
```

### Bước 2: Get Test USDC

**Option A: Faucet (recommended)**
1. Go to https://faucet.circle.com/
2. Select "Arc Testnet"
3. Paste your wallet address
4. Receive USDC

**Option B: Request from deployer**
- Send your address to deployer
- Deployer will send test USDC

### Bước 3: Open App

```
http://localhost:3456
```

hoặc nếu muốn access từ máy khác trong LAN:
```
http://192.168.0.XXX:3456
```

### Bước 4: Connect Wallet

1. Click **"Connect Wallet"**
2. Select **OKX Wallet**
3. Approve connection
4. Switch to **Arc Testnet** network

### Bước 5: Test Features

**A. Browse Plans**
- Click "Plans" → see 1 plan: "Pro API Access"
- Plan details: 10 USDC / 30 days
- Created by: 0x7759...d978

**B. Subscribe to Plan**
1. Click "Subscribe" on plan card
2. Approve USDC spending (first time only)
3. Confirm subscription transaction
4. Wait for confirmation (~2-5 seconds)
5. Success! You're subscribed

**C. View Dashboard**
1. Click "Dashboard"
2. See your active subscriptions
3. See USDC balance
4. Can cancel subscription anytime

**D. Merchant Features** (if you're the deployer)
1. Click "Merchant"
2. Create new plans
3. View subscribers
4. Charge subscribers manually

---

## 🔧 Technical Details

**Smart Contracts:**
- Solidity 0.8.20
- Foundry v1.7.1
- 23/23 tests passing
- Gas optimized

**Frontend:**
- Next.js 14 (App Router)
- RainbowKit + Wagmi
- Light theme
- Responsive design

**Key Features:**
- ✅ USDC-native payments
- ✅ Flexible intervals (seconds to years)
- ✅ Manual charging (no keeper yet)
- ✅ Cancel anytime
- ✅ Onchain transparency

---

## 🐛 Known Issues

1. **No auto-charging yet** — merchants must charge manually
2. **No email notifications** — all onchain only
3. **Testnet only** — not production ready

---

## 📝 Next Steps

**For testing:**
1. Get USDC from faucet
2. Subscribe to demo plan
3. Test full flow
4. Report bugs/feedback

**For development:**
1. Add keeper bot for auto-charging
2. Add email notifications
3. Add more payment tokens
4. Deploy to mainnet

---

## 🆘 Troubleshooting

**"Insufficient balance"**
→ Get USDC from faucet: https://faucet.circle.com/

**"Wrong network"**
→ Switch to Arc Testnet (ChainID 5042002)

**"Transaction failed"**
→ Check gas balance, try again

**"Can't connect wallet"**
→ Refresh page, reconnect

**App not loading**
→ Check if server running: `curl http://localhost:3456`

---

## 📞 Contact

**Deployer:** 0x7759a966daF110bD9c541B172ccC44AC1eE6d978  
**Project:** ArcSub — USDC Subscription Manager  
**Grant:** Arc Builder Grant Application

---

**🎉 Happy Testing!**
