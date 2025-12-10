#!/bin/bash

echo "🚀 Setting up DBWD Protocol..."

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Setup backend
echo "🔧 Setting up backend..."
cd backend
npm install
cd ..

# Setup frontend
echo "🎨 Setting up frontend..."
cd frontend
npm install
cd ..

# Setup Python agent
echo "🤖 Setting up AI agent..."
cd agent
pip install -r requirements.txt
cd ..

# Setup CLI
echo "⚡ Setting up CLI..."
cd cli
npm install commander ethers
chmod +x dbwd-cli.js
cd ..

# Compile contracts
echo "📋 Compiling smart contracts..."
npx hardhat compile

# Run tests
echo "🧪 Running tests..."
npx hardhat test

# Setup database (if PostgreSQL is available)
if command -v psql &> /dev/null; then
    echo "🗄️ Setting up database..."
    createdb dbwd 2>/dev/null || echo "Database already exists"
fi

echo "✅ DBWD Protocol setup complete!"
echo ""
echo "🎯 Quick start commands:"
echo "  npm run test      - Run contract tests"
echo "  npm run deploy    - Deploy contracts"
echo "  npm run dev       - Start frontend"
echo "  npm run backend   - Start backend"
echo "  npm run agent     - Run AI agent"
echo ""
echo "📚 See README.md for detailed documentation"
