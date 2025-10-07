# Deployment Guide

Comprehensive deployment guide for the Tokenized Real Estate Platform across different environments.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Deployment](#local-development-deployment)
3. [Sepolia Testnet Deployment](#sepolia-testnet-deployment)
4. [Production Deployment](#production-deployment)
5. [Service-Specific Deployment](#service-specific-deployment)
6. [Monitoring & Maintenance](#monitoring--maintenance)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Tools

- **Node.js** v18+ and npm
- **Docker** & Docker Compose
- **PostgreSQL** 14+
- **Git**
- **MetaMask** wallet

### Required Accounts

- **Alchemy** or **Infura** account (for Ethereum RPC)
- **Etherscan** API key (for contract verification)
- **AWS** / **Render** / **Railway** account (for cloud deployment)
- **Vercel** account (for frontend deployment)

### Blockchain Requirements

- **Sepolia testnet**: ~0.5 ETH for contract deployment and testing
- **Mainnet**: ~2-5 ETH for production deployment (varies with gas prices)

---

## Local Development Deployment

### 1. Clone and Install

```bash
git clone <repository-url>
cd realstate-blockchain
npm install
```

### 2. Setup Environment Variables

**Quick Setup (Windows)**:
```bash
setup-env.bat
```

**Quick Setup (Linux/Mac)**:
```bash
chmod +x setup-env.sh
./setup-env.sh
```

**Manual Setup**:
```bash
cp .env.example .env
cp apps/services/api-gateway/.env.example apps/services/api-gateway/.env
cp apps/services/auth-service/.env.example apps/services/auth-service/.env
cp apps/services/user-service/.env.example apps/services/user-service/.env
cp apps/services/property-service/.env.example apps/services/property-service/.env
cp apps/services/transaction-service/.env.example apps/services/transaction-service/.env
cp apps/web/.env.example apps/web/.env.local
cp packages/contracts/.env.example packages/contracts/.env
cp packages/database/.env.example packages/database/.env
```

### 3. Configure Database

Update `DATABASE_URL` in all service .env files:
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/realstate_db?schema=public"
```

Start PostgreSQL:
```bash
docker-compose up -d postgres
```

### 4. Setup Database Schema

```bash
cd packages/database
npm run db:generate
npm run db:push
```

### 5. Deploy Local Smart Contracts

```bash
cd packages/contracts

# Start local hardhat node
npm run node

# In another terminal, deploy contracts
npm run deploy:localhost
```

Copy the deployed **Factory Contract Address** to:
- `apps/services/property-service/.env` → `FACTORY_CONTRACT_ADDRESS`
- `apps/services/transaction-service/.env` → `FACTORY_CONTRACT_ADDRESS`
- `apps/web/.env.local` → `NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS`

### 6. Start All Services

From root directory:
```bash
npm run dev
```

This starts:
- API Gateway: http://localhost:3000
- Auth Service: http://localhost:3001
- User Service: http://localhost:3002
- Property Service: http://localhost:3003
- Transaction Service: http://localhost:3004
- Frontend: http://localhost:3001

### 7. Access the Application

- **Frontend**: http://localhost:3001
- **API Docs**: http://localhost:3000/api/docs
- **Database**: localhost:5432 (use Prisma Studio: `npx prisma studio`)

### 8. Create Admin User

```bash
# Connect to database
docker exec -it postgres psql -U postgres -d realstate_db

# Update user role
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

---

## Sepolia Testnet Deployment

### 1. Get Sepolia ETH

Get test ETH from:
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

You need ~0.5 ETH for deployment.

### 2. Setup Alchemy/Infura

1. Create account at [Alchemy](https://www.alchemy.com/) or [Infura](https://infura.io/)
2. Create new app for **Sepolia** network
3. Copy your API URL

### 3. Configure Environment

Update `packages/contracts/.env`:
```bash
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=your_metamask_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

**⚠️ IMPORTANT**: Never commit your private key to Git!

### 4. Deploy Smart Contracts

```bash
cd packages/contracts
npm run deploy:sepolia
```

Expected output:
```
Deploying PropertyFactory...
PropertyFactory deployed to: 0x1234...abcd
Deploying PropertyToken implementation...
PropertyToken implementation: 0x5678...efgh
```

### 5. Verify Contracts on Etherscan

```bash
npx hardhat verify --network sepolia 0x1234...abcd
```

### 6. Update Service Configuration

Copy deployed addresses to:

**apps/services/property-service/.env**:
```bash
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
FACTORY_CONTRACT_ADDRESS=0x1234...abcd
PRIVATE_KEY=your_deployment_private_key
CHAIN_ID=11155111
```

**apps/services/transaction-service/.env**:
```bash
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
FACTORY_CONTRACT_ADDRESS=0x1234...abcd
CHAIN_ID=11155111
```

**apps/web/.env.local**:
```bash
NEXT_PUBLIC_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x1234...abcd
NEXT_PUBLIC_CHAIN_ID=11155111
```

### 7. Deploy Backend Services

See [Service-Specific Deployment](#service-specific-deployment) below.

### 8. Deploy Frontend

```bash
cd apps/web

# Build
npm run build

# Deploy to Vercel
vercel --prod
```

### 9. Test on Sepolia

1. Connect MetaMask to Sepolia network
2. Register on your deployed frontend
3. Create a property as admin
4. Tokenize the property
5. Purchase tokens with MetaMask
6. Verify transaction on [Sepolia Etherscan](https://sepolia.etherscan.io/)

---

## Production Deployment

### ⚠️ SECURITY CHECKLIST

Before production deployment:

- [ ] All environment variables use strong, unique secrets
- [ ] Private keys stored in secure vault (AWS Secrets Manager, HashiCorp Vault)
- [ ] Database uses SSL/TLS connection
- [ ] JWT_EXPIRES_IN reduced to 5m
- [ ] BCRYPT_ROUNDS increased to 12
- [ ] CORS_ORIGIN restricted to production domain only
- [ ] Rate limiting enabled on API Gateway
- [ ] All services use HTTPS
- [ ] Database backups configured
- [ ] Monitoring and alerting set up
- [ ] Smart contracts audited by security firm
- [ ] Bug bounty program in place

### 1. Smart Contract Deployment

**Mainnet deployment requires significant ETH (~2-5 ETH)**

```bash
cd packages/contracts

# Update .env for mainnet
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=your_production_private_key

# Deploy to mainnet
npm run deploy:mainnet
```

**⚠️ CRITICAL**: Test thoroughly on testnet before mainnet deployment!

### 2. Database Setup

Use managed PostgreSQL service:
- **AWS RDS** (recommended for production)
- **Google Cloud SQL**
- **DigitalOcean Managed Databases**

Configure with:
- SSL required
- Automated backups (daily)
- Read replicas for scaling
- Connection pooling

### 3. Deploy Microservices

See [Service-Specific Deployment](#service-specific-deployment) below.

### 4. Deploy Frontend to Vercel

```bash
cd apps/web

# Set environment variables in Vercel dashboard
# Deploy
vercel --prod
```

Environment variables in Vercel:
- `NEXT_PUBLIC_API_URL=https://api.yourapp.com/api/v1`
- `NEXT_PUBLIC_CHAIN_ID=1`
- `NEXT_PUBLIC_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY`
- `NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS=0x...`

### 5. DNS Configuration

Point your domain to:
- **Frontend**: Vercel deployment
- **API**: Load balancer for backend services

Example:
- `www.yourapp.com` → Vercel
- `api.yourapp.com` → AWS Load Balancer

### 6. Enable HTTPS

Use Let's Encrypt or cloud provider SSL:
- Vercel handles frontend SSL automatically
- AWS ALB/NLB for backend SSL termination

### 7. Setup Monitoring

- **Application Monitoring**: Sentry, DataDog, New Relic
- **Uptime Monitoring**: UptimeRobot, Pingdom
- **Log Aggregation**: CloudWatch, LogDNA, Papertrail
- **Blockchain Monitoring**: Alchemy Notify, Blocknative

---

## Service-Specific Deployment

### Option 1: AWS (Recommended for Production)

#### Deploy to ECS/Fargate

1. **Build Docker images**:
```bash
# API Gateway
cd apps/services/api-gateway
docker build -t realstate-api-gateway .

# Repeat for other services
```

2. **Push to ECR**:
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

docker tag realstate-api-gateway:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/realstate-api-gateway:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/realstate-api-gateway:latest
```

3. **Create ECS Task Definitions** for each service

4. **Create ECS Services** with:
   - Auto-scaling policies
   - Health checks
   - Load balancer integration

5. **Configure RDS** for PostgreSQL

6. **Setup ALB** (Application Load Balancer) for API Gateway

#### Estimated Monthly Cost:
- ECS Fargate: $50-200 (depending on traffic)
- RDS PostgreSQL: $50-150
- ALB: $20-40
- Data transfer: Variable
- **Total**: ~$150-400/month

---

### Option 2: Render

1. **Create New Web Service** for each microservice
2. **Configure Environment Variables** in Render dashboard
3. **Connect GitHub repository**
4. **Set build command**: `npm install && npm run build`
5. **Set start command**: `npm start`

#### Estimated Monthly Cost:
- 5 services × $7/month = $35
- PostgreSQL: $7/month
- **Total**: ~$42/month (starter plan)

---

### Option 3: Railway

1. **Install Railway CLI**:
```bash
npm install -g @railway/cli
```

2. **Deploy services**:
```bash
railway login
railway init
railway up
```

3. **Add PostgreSQL**:
```bash
railway add
# Select PostgreSQL
```

#### Estimated Monthly Cost:
- Pay-as-you-go: ~$20-50/month (low traffic)

---

### Option 4: Docker Compose (VPS)

1. **Get VPS** (DigitalOcean, Linode, Vultr)
   - Minimum: 4GB RAM, 2 vCPUs
   - Recommended: 8GB RAM, 4 vCPUs

2. **Setup Docker** on VPS

3. **Create docker-compose.prod.yml**:
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  api-gateway:
    build: ./apps/services/api-gateway
    environment:
      DATABASE_URL: ${DATABASE_URL}
    ports:
      - "3000:3000"
    depends_on:
      - postgres

  # Add other services...
```

4. **Deploy**:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

5. **Setup Nginx** as reverse proxy

#### Estimated Monthly Cost:
- VPS: $20-60/month
- Domain: $10-20/year

---

## Monitoring & Maintenance

### Health Checks

Implement health check endpoints for all services:

```typescript
// health.controller.ts
@Get('health')
health() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
}
```

### Database Backups

**Automated daily backups**:
```bash
# Backup script
pg_dump -U postgres realstate_db | gzip > backup_$(date +%Y%m%d).sql.gz

# Restore
gunzip -c backup_20240101.sql.gz | psql -U postgres realstate_db
```

### Log Management

Use structured logging with Winston or Pino:

```typescript
logger.info('Property tokenized', {
  propertyId: property.id,
  contractAddress: address,
  owner: user.id,
});
```

### Blockchain Monitoring

Monitor:
- Contract balance
- Gas prices
- Failed transactions
- Event listener health

Set up alerts for:
- Low contract balance
- Failed transaction > 3
- Event listener down > 5min

### Performance Monitoring

Track:
- API response times
- Database query performance
- Blockchain RPC latency
- Frontend load times

---

## Troubleshooting

### Issue: Contract Deployment Fails

**Symptoms**: Transaction reverts or times out

**Solutions**:
1. Check you have enough ETH for gas
2. Increase gas limit in hardhat.config.ts
3. Verify RPC URL is correct
4. Check network congestion (try later or increase gas price)

```bash
# Check balance
cast balance --rpc-url $RPC_URL $YOUR_ADDRESS

# Estimate gas
npx hardhat estimate-gas --network sepolia
```

---

### Issue: Database Connection Fails

**Symptoms**: Services can't connect to PostgreSQL

**Solutions**:
1. Verify DATABASE_URL format:
   ```
   postgresql://user:password@host:5432/database?schema=public
   ```
2. Check PostgreSQL is running:
   ```bash
   docker ps | grep postgres
   ```
3. Test connection:
   ```bash
   psql "postgresql://user:password@host:5432/database"
   ```
4. Check firewall rules allow port 5432

---

### Issue: MetaMask Connection Fails

**Symptoms**: "Wrong network" or "Can't connect wallet"

**Solutions**:
1. Verify NEXT_PUBLIC_CHAIN_ID matches MetaMask network
2. Add network to MetaMask:
   - Network Name: Sepolia
   - RPC URL: https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
   - Chain ID: 11155111
   - Currency Symbol: ETH
3. Clear MetaMask cache
4. Try different browser/incognito mode

---

### Issue: Event Listener Not Updating

**Symptoms**: Purchases not reflected in dashboard

**Solutions**:
1. Check transaction-service logs:
   ```bash
   docker logs transaction-service
   ```
2. Verify FACTORY_CONTRACT_ADDRESS is correct
3. Check RPC_URL is accessible
4. Reduce LISTENER_INTERVAL for faster checks
5. Check START_BLOCK is before deployment block

---

### Issue: CORS Errors

**Symptoms**: API requests blocked by browser

**Solutions**:
1. Update CORS_ORIGIN in api-gateway/.env:
   ```bash
   CORS_ORIGIN=https://yourapp.com
   ```
2. Ensure no trailing slash in URL
3. Include protocol (https://)
4. For multiple origins, use comma-separated list

---

### Issue: High Gas Costs

**Symptoms**: Contract deployment costs too much

**Solutions**:
1. Wait for low gas periods (weekends, nights)
2. Use gas price tracker: https://etherscan.io/gastracker
3. Optimize contracts (remove unnecessary state variables)
4. Consider Layer 2 solutions (Arbitrum, Optimism)

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Smart contracts deployed and verified
- [ ] Security audit completed
- [ ] Load testing completed
- [ ] Backup strategy in place

### Deployment
- [ ] Smart contracts deployed
- [ ] Database setup
- [ ] Backend services deployed
- [ ] Frontend deployed
- [ ] DNS configured
- [ ] SSL certificates installed
- [ ] Monitoring enabled

### Post-Deployment
- [ ] Health checks passing
- [ ] Create test transaction
- [ ] Verify event listeners working
- [ ] Check all pages load correctly
- [ ] Test user registration and login
- [ ] Test property creation and tokenization
- [ ] Test token purchase flow
- [ ] Set up alerts
- [ ] Document deployment

---

## Cost Estimates

### Development (Free)
- Local development: $0
- Sepolia testnet: Free ETH from faucets
- Alchemy/Infura free tier: $0

### Staging (~$50-100/month)
- Render/Railway: $40-50
- Alchemy/Infura paid tier: $10-50

### Production (~$200-500/month)
- AWS ECS + RDS: $150-400
- Alchemy/Infura production: $50-100
- Domain + SSL: $1-5
- Monitoring tools: $0-50

### Mainnet Deployment (One-time)
- Contract deployment: 2-5 ETH (~$4,000-10,000)
- Security audit: $10,000-50,000
- Bug bounty: $5,000-20,000

---

## Support Resources

- **Hardhat Docs**: https://hardhat.org/docs
- **NestJS Docs**: https://docs.nestjs.com
- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Ethers.js Docs**: https://docs.ethers.org/v6
- **Alchemy Docs**: https://docs.alchemy.com
- **Vercel Docs**: https://vercel.com/docs

---

**Ready to deploy? Start with local development, then Sepolia testnet, and finally production!**
