# Complete Avalanche Project Setup Guide

## Overview
This guide will help you build a full-stack project on Avalanche with blockchain integration, database, AI features, and a modern frontend.

---

## 1. Understanding Avalanche Primary Network

**Avalanche Primary Network** consists of three chains:

### C-Chain (Contract Chain)
- **Purpose**: Smart contract deployment (EVM-compatible)
- **Use for**: Your dApp's smart contracts
- **Mainnet RPC**: `https://api.avax.network/ext/bc/C/rpc`
- **Fuji Testnet RPC**: `https://api.avax-test.network/ext/bc/C/rpc`
- **Chain ID**: 43114 (Mainnet), 43113 (Fuji)

### P-Chain (Platform Chain)
- **Purpose**: Validator operations, staking, Avalanche L1 management
- **Use for**: Network-level operations

### X-Chain (Exchange Chain)
- **Purpose**: Native token operations
- **Use for**: AVAX transfers and native tokens

---

## 2. Project Structure

```
avalanche-project/
├── contracts/              # Smart contracts
│   ├── MyContract.sol
│   └── hardhat.config.js
├── backend/               # Node.js API
│   ├── server.js
│   ├── routes/
│   └── models/
├── frontend/              # Next.js app
│   ├── pages/
│   ├── components/
│   └── utils/
├── .env                   # Environment variables
└── package.json
```

---

## 3. Environment Configuration (.env)

```bash
# ======================
# Blockchain Configuration
# ======================
# Fuji Testnet (for development)
RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
CHAIN_ID=43113

# Mainnet (for production)
# RPC_URL=https://api.avax.network/ext/bc/C/rpc
# CHAIN_ID=43114

# Your wallet private key (NEVER commit this!)
PRIVATE_KEY=your_private_key_here

# Deployed contract address (fill after deployment)
CONTRACT_ADDRESS=deployed_contract_address

# ======================
# Database Configuration
# ======================
DATABASE_URL=postgresql://localhost/dbwd
# or for cloud database:
# DATABASE_URL=postgresql://username:password@host:5432/database_name

# ======================
# AI Configuration
# ======================
OPENAI_API_KEY=your_openai_key_here

# ======================
# Frontend Configuration
# ======================
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
NEXT_PUBLIC_CHAIN_ID=43113
NEXT_PUBLIC_CONTRACT_ADDRESS=deployed_contract_address

# ======================
# Backend Configuration
# ======================
PORT=3001
NODE_ENV=development
```

---

## 4. Getting Started

### Step 1: Get Test AVAX
1. Go to [Avalanche Fuji Faucet](https://build.avax.network/console/primary-network/faucet)
2. Enter your C-Chain address
3. Receive test AVAX for development

### Step 2: Set Up Your Wallet
```javascript
// Install dependencies
npm install ethers dotenv

// Get your private key from MetaMask:
// MetaMask > Account Details > Export Private Key
```

### Step 3: Install Dependencies

**For Smart Contracts (Hardhat):**
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npm install @openzeppelin/contracts
```

**For Backend:**
```bash
npm install express cors dotenv ethers pg
npm install --save-dev nodemon
```

**For Frontend (Next.js):**
```bash
npx create-next-app@latest frontend
cd frontend
npm install ethers @web3modal/wagmi wagmi viem@2.x @tanstack/react-query
```

---

## 5. Smart Contract Setup

### hardhat.config.js
```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20",
  networks: {
    fuji: {
      url: process.env.RPC_URL,
      chainId: 43113,
      accounts: [process.env.PRIVATE_KEY]
    },
    mainnet: {
      url: "https://api.avax.network/ext/bc/C/rpc",
      chainId: 43114,
      accounts: [process.env.PRIVATE_KEY]
    }
  }
};
```

### Example Contract (contracts/MyContract.sol)
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MyContract {
    string public message;
    
    event MessageUpdated(string newMessage);
    
    constructor(string memory _initialMessage) {
        message = _initialMessage;
    }
    
    function updateMessage(string memory _newMessage) public {
        message = _newMessage;
        emit MessageUpdated(_newMessage);
    }
    
    function getMessage() public view returns (string memory) {
        return message;
    }
}
```

### Deploy Script
```javascript
// scripts/deploy.js
async function main() {
  const MyContract = await ethers.getContractFactory("MyContract");
  const contract = await MyContract.deploy("Hello Avalanche!");
  await contract.deployed();
  
  console.log("Contract deployed to:", contract.address);
  console.log("Add this to your .env file:");
  console.log(`CONTRACT_ADDRESS=${contract.address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

**Deploy:**
```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network fuji
```

---

## 6. Backend Setup

### server.js
```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// Database setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Blockchain setup
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  ['function getMessage() view returns (string)'],
  provider
);

// API Routes
app.get('/api/message', async (req, res) => {
  try {
    const message = await contract.getMessage();
    res.json({ message });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
```

---

## 7. Frontend Setup (Next.js)

### Configure Wagmi (app/providers.js)
```javascript
'use client';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { avalancheFuji } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createWeb3Modal } from '@web3modal/wagmi/react';

const queryClient = new QueryClient();

const config = createConfig({
  chains: [avalancheFuji],
  transports: {
    [avalancheFuji.id]: http(process.env.NEXT_PUBLIC_RPC_URL)
  }
});

createWeb3Modal({
  wagmiConfig: config,
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID
});

export function Providers({ children }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

### Interact with Contract (components/ContractInteraction.js)
```javascript
'use client';
import { useReadContract, useWriteContract } from 'wagmi';
import { useState } from 'react';

const contractABI = [
  'function getMessage() view returns (string)',
  'function updateMessage(string) public'
];

export default function ContractInteraction() {
  const [newMessage, setNewMessage] = useState('');
  
  const { data: message } = useReadContract({
    address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS,
    abi: contractABI,
    functionName: 'getMessage'
  });
  
  const { writeContract } = useWriteContract();
  
  const handleUpdate = () => {
    writeContract({
      address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS,
      abi: contractABI,
      functionName: 'updateMessage',
      args: [newMessage]
    });
  };
  
  return (
    <div>
      <h2>Current Message: {message}</h2>
      <input 
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        placeholder="New message"
      />
      <button onClick={handleUpdate}>Update</button>
    </div>
  );
}
```

---

## 8. Database Setup (PostgreSQL)

```sql
-- Create database
CREATE DATABASE dbwd;

-- Connect to database
\c dbwd

-- Example table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  wallet_address VARCHAR(42) UNIQUE NOT NULL,
  username VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  tx_hash VARCHAR(66) NOT NULL,
  action VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 9. Additional Resources

### Get Your API Keys

**OpenAI API Key:**
1. Go to https://platform.openai.com/api-keys
2. Create new secret key
3. Add to .env

**WalletConnect Project ID:**
1. Go to https://cloud.walletconnect.com/
2. Create new project
3. Copy Project ID to .env

### Important Links
- **Fuji Faucet**: https://build.avax.network/console/primary-network/faucet
- **C-Chain Explorer**: https://subnets-test.avax.network/c-chain
- **Documentation**: https://build.avax.network/docs
- **Add Avalanche to MetaMask**: Use Chain ID 43113 and RPC URL above

---

## 10. Security Checklist

✅ **NEVER commit .env file to Git**
```bash
# Add to .gitignore
.env
.env.local
```

✅ **Use environment variables for all sensitive data**

✅ **Test on Fuji testnet first**

✅ **Audit smart contracts before mainnet deployment**

✅ **Use a separate wallet for development**

---

## 11. Running Your Project

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev

# Terminal 3: Deploy/interact with contracts
npx hardhat run scripts/deploy.js --network fuji
```

---

## Questions About the Documentation?

Based on the Avalanche Primary Network documentation:

1. **Which chain do I deploy contracts to?** → C-Chain (EVM-compatible)
2. **What's the minimum stake for validators?** → 2,000 AVAX
3. **Can I use Solidity?** → Yes, C-Chain supports Solidity
4. **What's the difference between chains?** → C-Chain (contracts), P-Chain (platform), X-Chain (assets)

Feel free to ask specific questions about any part of this setup!