"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlockchainService = void 0;
const common_1 = require("@nestjs/common");
const ethers_1 = require("ethers");
const shared_1 = require("@realstate/shared");
const logger = (0, shared_1.createLogger)('Blockchain-Service');
const PropertyFactoryABI = [
    'function createPropertyToken(string memory name, string memory symbol, string memory propertyId, uint256 propertyValue, uint256 maxSupply, uint256 pricePerToken) external returns (address)',
    'function getPropertyToken(string memory propertyId) external view returns (address)',
    'event PropertyTokenCreated(string indexed propertyId, address indexed tokenAddress, string name, string symbol, uint256 maxSupply, uint256 pricePerToken)',
];
let BlockchainService = class BlockchainService {
    constructor() {
        this.initializeBlockchain();
    }
    initializeBlockchain() {
        const rpcUrl = process.env.RPC_URL;
        const privateKey = process.env.PRIVATE_KEY;
        const factoryAddress = process.env.FACTORY_CONTRACT_ADDRESS;
        if (!rpcUrl || !privateKey || !factoryAddress) {
            logger.warn('Blockchain configuration incomplete. Some features may not work.');
            return;
        }
        this.provider = new ethers_1.ethers.JsonRpcProvider(rpcUrl);
        this.wallet = new ethers_1.ethers.Wallet(privateKey, this.provider);
        this.factoryContract = new ethers_1.ethers.Contract(factoryAddress, PropertyFactoryABI, this.wallet);
        logger.info('Blockchain service initialized successfully', { factoryAddress });
    }
    async deployPropertyToken(property) {
        if (!this.factoryContract) {
            throw new Error('Blockchain not configured');
        }
        const tokenName = property.name;
        const tokenSymbol = this.generateTokenSymbol(property.name);
        const propertyValue = ethers_1.ethers.parseEther(property.totalValue.toString());
        const pricePerToken = ethers_1.ethers.parseEther(property.pricePerToken.toString());
        logger.info('Deploying property token', {
            propertyName: property.name,
            totalSupply: property.totalSupply,
            pricePerToken: property.pricePerToken
        });
        const tx = await this.factoryContract.createPropertyToken(tokenName, tokenSymbol, property.id, propertyValue, property.totalSupply, pricePerToken);
        logger.info('Transaction sent', { txHash: tx.hash });
        const receipt = await tx.wait();
        logger.info('Transaction confirmed', { blockNumber: receipt.blockNumber });
        const tokenAddress = await this.factoryContract.getPropertyToken(property.id);
        logger.info('Property token deployed successfully', {
            contractAddress: tokenAddress,
            tokenSymbol,
            propertyId: property.id
        });
        return {
            contractAddress: tokenAddress,
            tokenSymbol,
        };
    }
    async getTokenContract(contractAddress) {
        if (!this.provider) {
            throw new Error('Blockchain not configured');
        }
        const PropertyTokenABI = [
            'function name() view returns (string)',
            'function symbol() view returns (string)',
            'function totalSupply() view returns (uint256)',
            'function balanceOf(address) view returns (uint256)',
            'function pricePerToken() view returns (uint256)',
            'function availableTokens() view returns (uint256)',
            'function propertyValue() view returns (uint256)',
            'function buyTokens(uint256) payable',
            'function transfer(address, uint256) returns (bool)',
        ];
        return new ethers_1.ethers.Contract(contractAddress, PropertyTokenABI, this.wallet);
    }
    generateTokenSymbol(propertyName) {
        const words = propertyName
            .toUpperCase()
            .split(' ')
            .filter((word) => word.length > 0);
        if (words.length === 1) {
            return words[0].substring(0, 4);
        }
        return words
            .map((word) => word[0])
            .join('')
            .substring(0, 4);
    }
    async getWalletBalance() {
        if (!this.wallet) {
            throw new Error('Wallet not configured');
        }
        const balance = await this.provider.getBalance(this.wallet.address);
        return ethers_1.ethers.formatEther(balance);
    }
    async getGasPrice() {
        if (!this.provider) {
            throw new Error('Provider not configured');
        }
        const feeData = await this.provider.getFeeData();
        return ethers_1.ethers.formatUnits(feeData.gasPrice || 0, 'gwei');
    }
};
exports.BlockchainService = BlockchainService;
exports.BlockchainService = BlockchainService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], BlockchainService);
//# sourceMappingURL=blockchain.service.js.map