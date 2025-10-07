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
let BlockchainService = class BlockchainService {
    constructor() {
        this.initializeBlockchain();
    }
    initializeBlockchain() {
        const rpcUrl = process.env.RPC_URL;
        const privateKey = process.env.PRIVATE_KEY;
        if (!rpcUrl || !privateKey) {
            console.warn('Blockchain configuration incomplete. Some features may not work.');
            return;
        }
        this.provider = new ethers_1.ethers.JsonRpcProvider(rpcUrl);
        this.wallet = new ethers_1.ethers.Wallet(privateKey, this.provider);
    }
    async purchaseTokens(contractAddress, tokenAmount, totalPrice) {
        if (!this.wallet) {
            throw new Error('Blockchain not configured');
        }
        const PropertyTokenABI = [
            'function buyTokens(uint256) payable',
            'event TokensPurchased(address indexed buyer, uint256 amount, uint256 totalCost)',
        ];
        const contract = new ethers_1.ethers.Contract(contractAddress, PropertyTokenABI, this.wallet);
        const priceInWei = ethers_1.ethers.parseEther(totalPrice.toString());
        console.log(`Purchasing ${tokenAmount} tokens for ${totalPrice} ETH`);
        const tx = await contract.buyTokens(tokenAmount, {
            value: priceInWei,
        });
        console.log(`Transaction sent: ${tx.hash}`);
        return tx;
    }
    async transferTokens(contractAddress, toAddress, tokenAmount) {
        if (!this.wallet) {
            throw new Error('Blockchain not configured');
        }
        const PropertyTokenABI = [
            'function transfer(address, uint256) returns (bool)',
            'event TokensTransferred(address indexed from, address indexed to, uint256 amount)',
        ];
        const contract = new ethers_1.ethers.Contract(contractAddress, PropertyTokenABI, this.wallet);
        console.log(`Transferring ${tokenAmount} tokens to ${toAddress}`);
        const tx = await contract.transfer(toAddress, tokenAmount);
        console.log(`Transaction sent: ${tx.hash}`);
        return tx;
    }
    async getTransactionReceipt(txHash) {
        if (!this.provider) {
            throw new Error('Provider not configured');
        }
        return await this.provider.getTransactionReceipt(txHash);
    }
    async getTokenBalance(contractAddress, walletAddress) {
        if (!this.provider) {
            throw new Error('Provider not configured');
        }
        const PropertyTokenABI = ['function balanceOf(address) view returns (uint256)'];
        const contract = new ethers_1.ethers.Contract(contractAddress, PropertyTokenABI, this.provider);
        const balance = await contract.balanceOf(walletAddress);
        return balance.toString();
    }
    async getBlockNumber() {
        if (!this.provider) {
            throw new Error('Provider not configured');
        }
        return await this.provider.getBlockNumber();
    }
};
exports.BlockchainService = BlockchainService;
exports.BlockchainService = BlockchainService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], BlockchainService);
//# sourceMappingURL=blockchain.service.js.map