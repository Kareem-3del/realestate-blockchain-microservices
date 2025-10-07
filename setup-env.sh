#!/bin/bash

# ==============================================
# Environment Setup Script
# ==============================================
# Quickly copy all .env.example files to .env

echo "🚀 Setting up environment files..."
echo ""

# Root
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✅ Created .env"
else
  echo "⚠️  .env already exists (skipped)"
fi

# Services
services=("api-gateway" "auth-service" "user-service" "property-service" "transaction-service")

for service in "${services[@]}"; do
  if [ ! -f "apps/services/$service/.env" ]; then
    cp "apps/services/$service/.env.example" "apps/services/$service/.env"
    echo "✅ Created apps/services/$service/.env"
  else
    echo "⚠️  apps/services/$service/.env already exists (skipped)"
  fi
done

# Frontend
if [ ! -f apps/web/.env.local ]; then
  cp apps/web/.env.example apps/web/.env.local
  echo "✅ Created apps/web/.env.local"
else
  echo "⚠️  apps/web/.env.local already exists (skipped)"
fi

# Contracts
if [ ! -f packages/contracts/.env ]; then
  cp packages/contracts/.env.example packages/contracts/.env
  echo "✅ Created packages/contracts/.env"
else
  echo "⚠️  packages/contracts/.env already exists (skipped)"
fi

# Database
if [ ! -f packages/database/.env ]; then
  cp packages/database/.env.example packages/database/.env
  echo "✅ Created packages/database/.env"
else
  echo "⚠️  packages/database/.env already exists (skipped)"
fi

echo ""
echo "✨ Environment files created!"
echo ""
echo "📝 Next steps:"
echo "  1. Update RPC URLs in .env files (get from Alchemy or Infura)"
echo "  2. Generate JWT secrets: openssl rand -base64 32"
echo "  3. Add your private key for contract deployment"
echo "  4. Deploy contracts: cd packages/contracts && npm run deploy:sepolia"
echo "  5. Update contract addresses in service .env files"
echo ""
echo "📖 See ENV_SETUP.md for detailed instructions"
