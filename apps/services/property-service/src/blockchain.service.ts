import { Injectable } from '@nestjs/common';
import { ethers } from 'ethers';
import { createLogger } from '@realstate/shared';

const logger = createLogger('Blockchain-Service');

// Import contract ABIs
const PropertyFactoryABI = [
  'function createPropertyToken(string memory name, string memory symbol, string memory propertyId, uint256 propertyValue, uint256 maxSupply, uint256 pricePerToken) external returns (address)',
  'function getPropertyToken(string memory propertyId) external view returns (address)',
  'event PropertyTokenCreated(string indexed propertyId, address indexed tokenAddress, string name, string symbol, uint256 maxSupply, uint256 pricePerToken)',
];

@Injectable()
export class BlockchainService {
  private provider: ethers.Provider;
  private wallet: ethers.Wallet;
  private factoryContract: ethers.Contract;

  constructor() {
    this.initializeBlockchain();
  }

  private initializeBlockchain() {
    const rpcUrl = process.env.RPC_URL;
    const privateKey = process.env.PRIVATE_KEY;
    const factoryAddress = process.env.FACTORY_CONTRACT_ADDRESS;

    if (!rpcUrl || !privateKey || !factoryAddress) {
      logger.warn('Blockchain configuration incomplete. Some features may not work.');
      return;
    }

    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.wallet = new ethers.Wallet(privateKey, this.provider);
    this.factoryContract = new ethers.Contract(factoryAddress, PropertyFactoryABI, this.wallet);
    logger.info('Blockchain service initialized successfully', { factoryAddress });
  }

  async deployPropertyToken(property: any): Promise<{ contractAddress: string; tokenSymbol: string }> {
    if (!this.factoryContract) {
      throw new Error('Blockchain not configured');
    }

    // Generate token name and symbol
    const tokenName = property.name;
    const tokenSymbol = this.generateTokenSymbol(property.name);

    // Convert values to Wei
    const propertyValue = ethers.parseEther(property.totalValue.toString());
    const pricePerToken = ethers.parseEther(property.pricePerToken.toString());

    logger.info('Deploying property token', {
      propertyName: property.name,
      totalSupply: property.totalSupply,
      pricePerToken: property.pricePerToken
    });

    // Create property token via factory
    const tx = await this.factoryContract.createPropertyToken(
      tokenName,
      tokenSymbol,
      property.id,
      propertyValue,
      property.totalSupply,
      pricePerToken
    );

    logger.info('Transaction sent', { txHash: tx.hash });

    // Wait for transaction confirmation
    const receipt = await tx.wait();
    logger.info('Transaction confirmed', { blockNumber: receipt.blockNumber });

    // Get the deployed token address from factory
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

  async getTokenContract(contractAddress: string) {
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

    return new ethers.Contract(contractAddress, PropertyTokenABI, this.wallet);
  }

  private generateTokenSymbol(propertyName: string): string {
    // Generate a token symbol from property name (e.g., "NYC Apartment" -> "NYCA")
    const words = propertyName
      .toUpperCase()
      .split(' ')
      .filter((word) => word.length > 0);

    if (words.length === 1) {
      return words[0].substring(0, 4);
    }

    // Take first letter of each word, max 4 characters
    return words
      .map((word) => word[0])
      .join('')
      .substring(0, 4);
  }

  async getWalletBalance(): Promise<string> {
    if (!this.wallet) {
      throw new Error('Wallet not configured');
    }

    const balance = await this.provider.getBalance(this.wallet.address);
    return ethers.formatEther(balance);
  }

  async getGasPrice(): Promise<string> {
    if (!this.provider) {
      throw new Error('Provider not configured');
    }

    const feeData = await this.provider.getFeeData();
    return ethers.formatUnits(feeData.gasPrice || 0, 'gwei');
  }
}
