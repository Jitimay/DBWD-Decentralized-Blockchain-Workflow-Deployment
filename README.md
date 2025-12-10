# DBWD Protocol - Decentralized Blockchain Workflow Deployment

🔺 **Complete blockchain workflow automation system with AI agents and Avalanche integration**

## 🚀 Features

- **Smart Contracts** - Deployed on Avalanche Fuji testnet
- **AI Agent** - OpenRouter integration for workflow generation
- **Frontend Dashboard** - React/Next.js with WalletConnect
- **Backend API** - GraphQL and REST endpoints
- **CLI Tools** - Command-line workflow management
- **x402 Compliance** - EIP-8004 standard workflows
- **ZK Verification** - Zero-knowledge proof system

## 📋 Deployed Contracts (Avalanche Fuji)

- **WorkflowRegistry:** `0x15c6467E18ecD53e2dc0205CB2371545f99fE823`
- **WorkflowExecutor:** `0x8a881BDC60a3b7063526c9C71Fa02ec3A0B825f3`
- **ZKVerifier:** `0xd0c9A202C2a8Ecd3cBad5c02515dd9746710f6f9`

## 🛠️ Quick Start

### Prerequisites
- Node.js 18+
- Python 3.8+
- PostgreSQL
- MetaMask wallet

### Installation

```bash
# Clone repository
git clone https://github.com/Jitimay/DBWD-Decentralized-Blockchain-Workflow-Deployment.git
cd DBWD-Decentralized-Blockchain-Workflow-Deployment

# Install dependencies
npm install
cd agent && pip install -r requirements.txt && cd ..
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# Setup environment
cp .env.example .env
# Add your private key and API keys to .env

# Start services
npm run start:all
```

### Environment Variables

```env
PRIVATE_KEY=your_avalanche_wallet_private_key
OPENROUTER_API_KEY=your_openrouter_api_key
WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
CONTRACT_ADDRESS=0x15c6467E18ecD53e2dc0205CB2371545f99fE823
DATABASE_URL=postgresql://dbwd:dbwd123@localhost/dbwd
```

## 🧪 Testing

```bash
# Test smart contracts
npx hardhat test --network fuji

# Test AI agent
cd agent && python main.py

# Test CLI tools
node cli/dbwd-cli.js generate "Your workflow description"

# Access applications
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
# GraphQL: http://localhost:3001/graphql
```

## 📁 Project Structure

```
DBWD/
├── contracts/          # Smart contracts (Solidity)
├── scripts/           # Deployment scripts
├── agent/             # AI agent (Python)
├── backend/           # API server (Node.js)
├── frontend/          # UI dashboard (React/Next.js)
├── cli/               # Command-line tools
├── test/              # Test suites
└── docs/              # Documentation
```

## 🔗 Links

- **Explorer:** https://subnets-test.avax.network/c-chain/address/0x15c6467E18ecD53e2dc0205CB2371545f99fE823
- **Documentation:** [Coming Soon]
- **Demo Video:** [Coming Soon]

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🏆 Built With

- **Avalanche** - Blockchain platform
- **OpenRouter** - AI model access
- **Hardhat** - Smart contract development
- **Next.js** - Frontend framework
- **GraphQL** - API layer
- **PostgreSQL** - Database
- **WalletConnect** - Wallet integration

---

**DBWD Protocol - Automating the future of blockchain workflows** 🚀
