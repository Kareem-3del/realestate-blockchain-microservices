# Setup Guide

## Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 14
- npm or yarn
- MetaMask wallet
- Alchemy/Infura API key (for Sepolia testnet)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup PostgreSQL Database

Create a PostgreSQL database:

```bash
psql -U postgres
CREATE DATABASE realstate_blockchain;
CREATE USER realstate WITH PASSWORD 'realstate123';
GRANT ALL PRIVILEGES ON DATABASE realstate_blockchain TO realstate;
\q
```

Or use Docker:

```bash
docker-compose up -d postgres
```

### 3. Configure Environment Variables

#### Database Package
```bash
cd packages/database
cp .env.example .env
# Edit .env with your database credentials
DATABASE_URL="postgresql://realstate:realstate123@localhost:5432/realstate_blockchain"
```

#### Smart Contracts
```bash
cd packages/contracts
cp .env.example .env
# Add your Alchemy/Infura API key and private key
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=your_wallet_private_key_here
```

#### API Gateway
```bash
cd apps/services/api-gateway
cp .env.example .env
# Configure JWT secrets and service hosts
```

### 4. Generate Prisma Client & Run Migrations

```bash
cd packages/database
npm run db:generate
npm run db:push
```

### 5. Compile Smart Contracts

```bash
cd packages/contracts
npm run build
```

### 6. Run Tests

#### Smart Contract Tests
```bash
cd packages/contracts
npm test
```

### 7. Deploy Smart Contracts (Local)

Start local Hardhat node:
```bash
cd packages/contracts
npx hardhat node
```

In another terminal, deploy:
```bash
cd packages/contracts
npm run deploy:local
```

### 8. Deploy to Sepolia Testnet

```bash
cd packages/contracts
npm run deploy:sepolia
```

Save the deployed contract addresses for backend configuration.

## Development

### Start All Services

```bash
# From root directory
npm run dev
```

This will start:
- API Gateway (port 3000)
- All microservices
- Frontend (port 3001)

### Start Individual Services

#### API Gateway
```bash
cd apps/services/api-gateway
npm run dev
```

#### Frontend
```bash
cd apps/web
npm run dev
```

## Project Structure

```
realstate-blockchain/
├── apps/
│   ├── web/                    # Next.js frontend (port 3001)
│   └── services/
│       ├── api-gateway/        # API Gateway (port 3000)
│       ├── auth-service/       # Auth microservice (port 3001)
│       ├── property-service/   # Property microservice (port 3003)
│       ├── transaction-service/# Transaction microservice (port 3004)
│       └── user-service/       # User microservice (port 3002)
├── packages/
│   ├── shared/                 # Shared types & utilities
│   ├── database/               # Prisma ORM & schemas
│   └── contracts/              # Smart contracts (Hardhat)
```

## API Documentation

Once the API Gateway is running, visit:
- Swagger UI: http://localhost:3000/api/docs

## Database Management

### Prisma Studio
```bash
cd packages/database
npm run db:studio
```

### Create Migration
```bash
cd packages/database
npm run db:migrate
```

## Troubleshooting

### Port Already in Use
If ports are already in use, modify the PORT variables in respective .env files.

### Database Connection Issues
- Ensure PostgreSQL is running
- Verify DATABASE_URL in .env files
- Check PostgreSQL user permissions

### Smart Contract Deployment Issues
- Ensure you have testnet ETH (Sepolia faucet)
- Verify PRIVATE_KEY has sufficient funds
- Check SEPOLIA_RPC_URL is valid

## Next Steps

1. ✅ Setup complete - foundation ready
2. 🔨 Implement individual microservices (auth, property, transaction, user services)
3. 🌐 Build Next.js frontend
4. 🧪 Integration testing
5. 🚀 Deployment

## Useful Commands

```bash
# Build all packages
npm run build

# Run tests
npm run test

# Format code
npm run format

# Clean build artifacts
npm run clean
```
