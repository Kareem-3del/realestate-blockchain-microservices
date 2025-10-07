# Environment Configuration Guide

Complete guide for setting up environment variables across all services and environments.

---

## Table of Contents

1. [Quick Start (Development)](#quick-start-development)
2. [Environment Files Structure](#environment-files-structure)
3. [Detailed Configuration](#detailed-configuration)
4. [Deployment Environments](#deployment-environments)
5. [Security Best Practices](#security-best-practices)

---

## Quick Start (Development)

### 1. Copy All Example Files

```bash
# Root configuration
cp .env.example .env

# Services
cp apps/services/api-gateway/.env.example apps/services/api-gateway/.env
cp apps/services/auth-service/.env.example apps/services/auth-service/.env
cp apps/services/user-service/.env.example apps/services/user-service/.env
cp apps/services/property-service/.env.example apps/services/property-service/.env
cp apps/services/transaction-service/.env.example apps/services/transaction-service/.env

# Frontend
cp apps/web/.env.example apps/web/.env.local

# Contracts
cp packages/contracts/.env.example packages/contracts/.env
cp packages/database/.env.example packages/database/.env
```

### 2. Update Critical Values

**For local development**, you only need to update:

1. **Blockchain RPC URL**: Get from [Alchemy](https://www.alchemy.com/) or [Infura](https://infura.io/)
2. **Private Key**: Export from MetaMask (for contract deployment)
3. **Database URL**: Update if using different credentials

---

## Environment Files Structure

```
realstate-blockchain/
├── .env                                    # Global config
├── packages/
│   ├── contracts/.env                      # Hardhat config
│   └── database/.env                       # Prisma config
├── apps/
│   ├── services/
│   │   ├── api-gateway/.env               # Gateway config
│   │   ├── auth-service/.env              # Auth config
│   │   ├── user-service/.env              # User service config
│   │   ├── property-service/.env          # Property service config
│   │   └── transaction-service/.env       # Transaction service config
│   └── web/.env.local                      # Next.js config
```

---

## Detailed Configuration

### Root Configuration (`.env`)

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"

# JWT Authentication
JWT_SECRET="generate-with: openssl rand -base64 32"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="generate-with: openssl rand -base64 32"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Blockchain
BLOCKCHAIN_NETWORK="sepolia"
BLOCKCHAIN_RPC_URL="https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID"
PRIVATE_KEY="your-wallet-private-key-for-deployments"
FACTORY_CONTRACT_ADDRESS="deployed-factory-contract-address"

# Microservices Ports
API_GATEWAY_PORT=3000
AUTH_SERVICE_PORT=3001
USER_SERVICE_PORT=3002
PROPERTY_SERVICE_PORT=3003
TRANSACTION_SERVICE_PORT=3004

# Frontend
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_NETWORK_NAME="Sepolia"

# CORS
CORS_ORIGIN="http://localhost:3001"

# Environment
NODE_ENV="development"
```

---

### API Gateway (`apps/services/api-gateway/.env`)

```bash
PORT=3000
NODE_ENV=development

# Microservices Configuration
AUTH_SERVICE_HOST=localhost
AUTH_SERVICE_PORT=3001
USER_SERVICE_HOST=localhost
USER_SERVICE_PORT=3002
PROPERTY_SERVICE_HOST=localhost
PROPERTY_SERVICE_PORT=3003
TRANSACTION_SERVICE_HOST=localhost
TRANSACTION_SERVICE_PORT=3004

# JWT (for verification)
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key
REFRESH_TOKEN_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3001

# Swagger
SWAGGER_TITLE="Real Estate Tokenization API"
SWAGGER_DESCRIPTION="API for blockchain-based real estate platform"
SWAGGER_VERSION="1.0"
SWAGGER_PATH="api/docs"
```

**Production Notes**:
- Change `CORS_ORIGIN` to your production frontend URL
- Use strong JWT secrets (32+ characters)
- Set `NODE_ENV=production`

---

### Auth Service (`apps/services/auth-service/.env`)

```bash
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key
REFRESH_TOKEN_EXPIRES_IN=7d

# Password Hashing
BCRYPT_ROUNDS=10
```

**Security Notes**:
- JWT_SECRET and REFRESH_TOKEN_SECRET must match across services
- Use at least 32 character random strings for secrets
- Generate with: `openssl rand -base64 32`
- Increase BCRYPT_ROUNDS to 12 for production

---

### User Service (`apps/services/user-service/.env`)

```bash
PORT=3002
NODE_ENV=development

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"
```

---

### Property Service (`apps/services/property-service/.env`)

```bash
PORT=3003
NODE_ENV=development

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"

# Blockchain Configuration
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
FACTORY_CONTRACT_ADDRESS=0x... # Deployed factory address
PRIVATE_KEY=your_private_key_here
CHAIN_ID=11155111

# Contract Deployment
GAS_LIMIT=5000000
GAS_PRICE=20000000000
```

**Blockchain Setup**:
1. Create account at [Alchemy](https://www.alchemy.com/) or [Infura](https://infura.io/)
2. Get RPC URL for Sepolia testnet
3. Export private key from MetaMask (Account Details → Export Private Key)
4. Get test ETH from [Sepolia Faucet](https://sepoliafaucet.com/)

---

### Transaction Service (`apps/services/transaction-service/.env`)

```bash
PORT=3004
NODE_ENV=development

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"

# Blockchain Configuration
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
FACTORY_CONTRACT_ADDRESS=0x... # Deployed factory address
CHAIN_ID=11155111

# Event Listener Configuration
LISTENER_INTERVAL=30000  # Check every 30 seconds
BLOCK_CONFIRMATIONS=3    # Wait for 3 confirmations
START_BLOCK=0            # Block to start listening from
```

**Event Listener Notes**:
- `LISTENER_INTERVAL`: How often to check for new events (milliseconds)
- `BLOCK_CONFIRMATIONS`: Number of blocks to wait before processing events
- `START_BLOCK`: Set to deployment block number to avoid scanning entire chain

---

### Frontend (`apps/web/.env.local`)

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1

# Blockchain Configuration
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_NETWORK_NAME=Sepolia

# App Configuration
NEXT_PUBLIC_APP_NAME=Real Estate MVP
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_APP_DESCRIPTION="Tokenized Real Estate Platform"

# Feature Flags
NEXT_PUBLIC_ENABLE_WALLET_AUTH=true
NEXT_PUBLIC_ENABLE_MARKETPLACE=true

# Analytics (Optional)
NEXT_PUBLIC_GA_ID=
```

**Important**:
- Use `.env.local` for Next.js (not `.env`)
- All public env vars must start with `NEXT_PUBLIC_`
- Never expose private keys or secrets in public env vars

---

### Contracts (`packages/contracts/.env`)

```bash
# Ethereum Network Configuration
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY

# Deployment Account
PRIVATE_KEY=your_private_key_here

# Contract Verification
ETHERSCAN_API_KEY=your_etherscan_api_key

# Gas Configuration
GAS_LIMIT=5000000
GAS_PRICE=20000000000  # 20 Gwei

# Network IDs
SEPOLIA_CHAIN_ID=11155111
MAINNET_CHAIN_ID=1
```

**Deployment Steps**:
1. Get Sepolia ETH from faucet
2. Run: `cd packages/contracts && npx hardhat run scripts/deploy.ts --network sepolia`
3. Copy deployed addresses to service .env files
4. Verify contracts: `npx hardhat verify --network sepolia CONTRACT_ADDRESS`

---

### Database (`packages/database/.env`)

```bash
# PostgreSQL Connection
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"

# Connection Pool
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
DATABASE_TIMEOUT=30000
```

---

## Deployment Environments

### Development (Local)

```bash
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/realstate_db
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
CORS_ORIGIN=http://localhost:3001
```

### Staging

```bash
NODE_ENV=staging
DATABASE_URL=postgresql://user:pass@staging-db.provider.com:5432/realstate_staging
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_API_URL=https://api-staging.yourapp.com/api/v1
CORS_ORIGIN=https://staging.yourapp.com
```

### Production

```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-db.provider.com:5432/realstate_prod
RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_API_URL=https://api.yourapp.com/api/v1
CORS_ORIGIN=https://www.yourapp.com

# Production-specific
BCRYPT_ROUNDS=12
JWT_EXPIRES_IN=5m
BLOCK_CONFIRMATIONS=6
```

---

## Security Best Practices

### 1. Generate Strong Secrets

```bash
# Generate JWT secret
openssl rand -base64 32

# Generate refresh token secret
openssl rand -base64 32

# Generate encryption key
openssl rand -hex 32
```

### 2. Never Commit .env Files

Ensure `.gitignore` includes:
```
.env
.env.local
.env*.local
*.env
```

### 3. Use Environment-Specific Values

| Variable | Development | Production |
|----------|-------------|------------|
| NODE_ENV | development | production |
| JWT_EXPIRES_IN | 15m | 5m |
| BCRYPT_ROUNDS | 10 | 12 |
| BLOCK_CONFIRMATIONS | 1 | 6 |
| LOG_LEVEL | debug | error |

### 4. Private Key Security

**NEVER**:
- Commit private keys to Git
- Share private keys in chat/email
- Use production keys in development
- Store keys in frontend code

**DO**:
- Use separate keys for each environment
- Store production keys in secure vault (AWS Secrets Manager, HashiCorp Vault)
- Use hardware wallets for production deployments
- Rotate keys regularly

### 5. Database Security

```bash
# Use strong passwords
DATABASE_URL="postgresql://user:$(openssl rand -base64 16)@host:5432/db"

# Enable SSL for production
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"

# Limit connection pool
DATABASE_POOL_MAX=10
```

---

## Troubleshooting

### Common Issues

**1. Database Connection Failed**
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check DATABASE_URL format
# Correct: postgresql://user:pass@host:5432/dbname
```

**2. MetaMask Connection Failed**
```bash
# Ensure NEXT_PUBLIC_CHAIN_ID matches MetaMask network
# Sepolia: 11155111
# Mainnet: 1
```

**3. Contract Deployment Failed**
```bash
# Check you have enough ETH
# Check PRIVATE_KEY is correct (starts with 0x)
# Check RPC_URL is accessible
```

**4. CORS Errors**
```bash
# Ensure CORS_ORIGIN matches frontend URL exactly
# Include protocol: http://localhost:3001
```

---

## Environment Variables Checklist

Before deployment, verify all required variables are set:

### Backend Services
- [ ] DATABASE_URL (all services)
- [ ] JWT_SECRET (api-gateway, auth-service)
- [ ] REFRESH_TOKEN_SECRET (api-gateway, auth-service)
- [ ] RPC_URL (property-service, transaction-service)
- [ ] FACTORY_CONTRACT_ADDRESS (property-service, transaction-service)
- [ ] PRIVATE_KEY (property-service)
- [ ] CORS_ORIGIN (api-gateway)

### Frontend
- [ ] NEXT_PUBLIC_API_URL
- [ ] NEXT_PUBLIC_CHAIN_ID
- [ ] NEXT_PUBLIC_RPC_URL
- [ ] NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS

### Contracts
- [ ] SEPOLIA_RPC_URL
- [ ] PRIVATE_KEY
- [ ] ETHERSCAN_API_KEY

---

## Next Steps

1. **Local Development**: Copy all `.env.example` files and update RPC URLs
2. **Deploy Contracts**: Run deployment script and update contract addresses
3. **Test Services**: Verify all services can connect to database and blockchain
4. **Deploy Staging**: Set up staging environment with test data
5. **Production**: Use secure vault for secrets and enable monitoring

---

**Need Help?**
- Alchemy Setup: https://docs.alchemy.com/
- Infura Setup: https://docs.infura.io/
- Sepolia Faucet: https://sepoliafaucet.com/
- Hardhat Docs: https://hardhat.org/docs
