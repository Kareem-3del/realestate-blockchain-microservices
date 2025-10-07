# Tokenized Real Estate Platform

A production-ready blockchain-based platform enabling fractional real estate ownership through tokenization.

## Overview

This platform allows property owners to tokenize their real estate assets into ERC20 tokens, enabling fractional ownership and trading. Investors can purchase property tokens using cryptocurrency, and the platform handles all blockchain interactions seamlessly.

**Status**: 71% Complete (24/34 tasks) - MVP Ready

## Key Features

- **Dual Authentication**: Email/password and MetaMask wallet login
- **Property Tokenization**: One-click smart contract deployment for properties
- **Marketplace**: Browse and purchase tokenized properties
- **Admin Panel**: Comprehensive property management interface
- **Real-time Sync**: Automatic blockchain event monitoring
- **Role-based Access**: Admin, Property Owner, and User roles
- **Secure Transactions**: On-chain token purchases with MetaMask

## Technology Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Ethers.js v6** for blockchain interaction
- **SWR** for data fetching
- **React Hook Form + Zod** for form validation

### Backend
- **NestJS** microservices architecture
- **PostgreSQL** with Prisma ORM
- **JWT** authentication
- **TCP** transport layer
- **Swagger** API documentation

### Blockchain
- **Solidity 0.8.20**
- **Hardhat** development environment
- **OpenZeppelin** contracts
- **ERC20** token standard
- **Factory Pattern** for deployment

## Project Structure

```
realstate-blockchain/
├── apps/
│   ├── web/                    # Next.js frontend (Port 3001)
│   │   ├── app/
│   │   │   ├── (root)/        # Landing page
│   │   │   ├── auth/          # Login/Register
│   │   │   ├── marketplace/   # Property listings
│   │   │   ├── properties/    # Property details
│   │   │   ├── dashboard/     # User portfolio
│   │   │   └── admin/         # Admin panel
│   │   ├── components/        # React components
│   │   ├── contexts/          # Web3 & Auth contexts
│   │   └── lib/               # Utilities
│   │
│   └── services/              # NestJS microservices
│       ├── api-gateway/       # Port 3000 (Entry point)
│       ├── auth-service/      # Port 3001 (Authentication)
│       ├── user-service/      # Port 3002 (User management)
│       ├── property-service/  # Port 3003 (Property & tokenization)
│       └── transaction-service/ # Port 3004 (Blockchain events)
│
├── packages/
│   ├── shared/                # Shared types & utilities
│   ├── database/              # Prisma schema & migrations
│   └── contracts/             # Solidity smart contracts
│       ├── PropertyToken.sol   # ERC20 property token
│       └── PropertyFactory.sol # Factory for token deployment
```

## Quick Start

### Prerequisites

- **Node.js** v18+
- **Docker** & Docker Compose
- **PostgreSQL** 14+
- **MetaMask** browser extension
- **Alchemy/Infura** account (for Ethereum RPC)

### 1. Clone & Install

```bash
git clone <repository-url>
cd realstate-blockchain
npm install
```

### 2. Setup Environment Variables

**Windows**:
```bash
setup-env.bat
```

**Linux/Mac**:
```bash
chmod +x setup-env.sh
./setup-env.sh
```

Then update RPC URLs and secrets in the created `.env` files.

**📖 See [ENV_SETUP.md](./ENV_SETUP.md) for detailed configuration guide**

### 3. Start Database

```bash
docker-compose up -d postgres
```

### 4. Setup Database Schema

```bash
cd packages/database
npm run db:generate
npm run db:push
```

### 5. Deploy Smart Contracts (Local)

```bash
cd packages/contracts
npm run node          # Terminal 1
npm run deploy:localhost  # Terminal 2
```

Copy the **Factory Contract Address** to service `.env` files.

### 6. Start All Services

```bash
npm run dev
```

### 7. Access the Platform

- **Frontend**: http://localhost:3001
- **API Gateway**: http://localhost:3000
- **API Docs**: http://localhost:3000/api/docs

### 8. Create Admin User

```bash
# Register through the UI, then:
docker exec -it postgres psql -U postgres -d realstate_db

UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

## Documentation

- **[ENV_SETUP.md](./ENV_SETUP.md)** - Complete environment configuration guide
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deployment guide for all environments
- **[PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md)** - Current project status and features
- **[PROGRESS.md](./PROGRESS.md)** - Development progress tracking

## Available Scripts

### Root Commands

```bash
npm run dev          # Start all services in development mode
npm run build        # Build all packages
npm run test         # Run all tests
npm run lint         # Lint all packages
```

### Service-Specific Commands

```bash
# Smart Contracts
cd packages/contracts
npm run compile      # Compile contracts
npm run test         # Run contract tests
npm run deploy:sepolia  # Deploy to Sepolia testnet
npm run deploy:localhost  # Deploy to local network

# Database
cd packages/database
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio

# Frontend
cd apps/web
npm run dev          # Start Next.js dev server
npm run build        # Build for production
npm run start        # Start production server
```

## Deployment

### Local Development
Already running if you followed Quick Start above.

### Sepolia Testnet
```bash
# 1. Get test ETH from faucet
# 2. Deploy contracts
cd packages/contracts
npm run deploy:sepolia

# 3. Update .env files with deployed addresses
# 4. Deploy services (see DEPLOYMENT.md)
```

### Production
See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for comprehensive production deployment guide including:
- AWS/Render/Railway deployment options
- Smart contract mainnet deployment
- Database setup and migration
- Frontend deployment to Vercel
- Monitoring and maintenance

## User Flows

### Investor Flow
1. Register/Login (email or MetaMask)
2. Browse marketplace
3. View property details
4. Connect MetaMask wallet
5. Purchase property tokens
6. Track portfolio in dashboard

### Property Owner Flow
1. Login as Admin/Property Owner
2. Navigate to Admin Panel
3. Add new property with details
4. Submit for approval (if required)
5. Tokenize property (deploys smart contract)
6. Monitor sales and ownership

### Admin Flow
1. Review pending properties
2. Approve/reject submissions
3. Monitor platform statistics
4. Manage all properties
5. Track tokenization status

## Architecture

### Microservices Communication
```
┌─────────────────────────────┐
│   Next.js Frontend          │
└──────────┬──────────────────┘
           │ HTTP/REST
           ↓
┌──────────────────────────────┐
│   API Gateway (Port 3000)    │
└──┬────┬────┬────┬────────────┘
   │    │    │    │ TCP
   ↓    ↓    ↓    ↓
┌────┐ ┌────┐ ┌────┐ ┌────┐
│Auth│ │User│ │Prop│ │Trns│
└────┘ └────┘ └────┘ └────┘
   │       │      │      │
   └───────┴──────┴──────┘
            │
    ┌───────┴────────┐
    │   PostgreSQL   │
    └────────────────┘
```

### Smart Contract Architecture
```
PropertyFactory (Deployer)
    ↓ creates
PropertyToken (ERC20)
    ↓ emits events
Transaction Service (Listener)
    ↓ syncs
Database
```

## Security Features

- **JWT** with refresh tokens
- **bcrypt** password hashing
- **Signature verification** for wallet auth
- **Role-based access control**
- **Input validation** with Zod schemas
- **SQL injection protection** (Prisma)
- **XSS protection** (Next.js built-in)
- **CORS configuration**
- **Rate limiting** (optional)

## Testing

```bash
# Smart Contract Tests
cd packages/contracts
npm test

# Unit Tests (when implemented)
npm run test

# Integration Tests (when implemented)
npm run test:integration

# E2E Tests (when implemented)
npm run test:e2e
```

## Troubleshooting

### Database Connection Failed
```bash
# Check PostgreSQL is running
docker-compose ps

# Restart database
docker-compose restart postgres
```

### MetaMask Connection Issues
- Ensure you're on the correct network (Sepolia/Localhost)
- Clear MetaMask cache
- Check `NEXT_PUBLIC_CHAIN_ID` matches network

### Contract Deployment Failed
- Ensure you have enough ETH for gas
- Verify `PRIVATE_KEY` and `RPC_URL` are correct
- Check network congestion

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for more troubleshooting.

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## Roadmap

- [x] Authentication system (email + wallet)
- [x] Property management
- [x] Smart contract deployment
- [x] Marketplace
- [x] User dashboard
- [x] Admin panel
- [ ] Sepolia testnet deployment
- [ ] Integration tests
- [ ] E2E tests
- [ ] Production deployment
- [ ] Security audit

See **[PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md)** for detailed progress.

## Support

- **Documentation**: See [ENV_SETUP.md](./ENV_SETUP.md) and [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Issues**: Open an issue on GitHub
- **Alchemy Support**: https://docs.alchemy.com
- **Hardhat Docs**: https://hardhat.org/docs
- **NestJS Docs**: https://docs.nestjs.com
- **Next.js Docs**: https://nextjs.org/docs

## License

MIT

## Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Hardhat for development environment
- NestJS for microservices framework
- Next.js for frontend framework
- Prisma for database ORM
