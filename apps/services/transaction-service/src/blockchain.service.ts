import { Injectable } from '@nestjs/common';
import { ethers } from 'ethers';

@Injectable()
export class BlockchainService {
  private provider: ethers.Provider;
  private wallet: ethers.Wallet;

  constructor() {
    this.initializeBlockchain();
  }

  private initializeBlockchain() {
    const rpcUrl = process.env.RPC_URL;
    const privateKey = process.env.PRIVATE_KEY;

    if (!rpcUrl || !privateKey) {
      console.warn('Blockchain configuration incomplete. Some features may not work.');
      return;
    }

    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.wallet = new ethers.Wallet(privateKey, this.provider);
  }

  async purchaseTokens(
    contractAddress: string,
    tokenAmount: number,
    totalPrice: number
  ): Promise<any> {
    if (!this.wallet) {
      throw new Error('Blockchain not configured');
    }

    const PropertyTokenABI = [
      'function buyTokens(uint256) payable',
      'event TokensPurchased(address indexed buyer, uint256 amount, uint256 totalCost)',
    ];

    const contract = new ethers.Contract(contractAddress, PropertyTokenABI, this.wallet);

    // Convert price to Wei
    const priceInWei = ethers.parseEther(totalPrice.toString());

    console.log(`Purchasing ${tokenAmount} tokens for ${totalPrice} ETH`);

    // Execute purchase
    const tx = await contract.buyTokens(tokenAmount, {
      value: priceInWei,
    });

    console.log(`Transaction sent: ${tx.hash}`);

    return tx;
  }

  async transferTokens(
    contractAddress: string,
    toAddress: string,
    tokenAmount: number
  ): Promise<any> {
    if (!this.wallet) {
      throw new Error('Blockchain not configured');
    }

    const PropertyTokenABI = [
      'function transfer(address, uint256) returns (bool)',
      'event TokensTransferred(address indexed from, address indexed to, uint256 amount)',
    ];

    const contract = new ethers.Contract(contractAddress, PropertyTokenABI, this.wallet);

    console.log(`Transferring ${tokenAmount} tokens to ${toAddress}`);

    const tx = await contract.transfer(toAddress, tokenAmount);

    console.log(`Transaction sent: ${tx.hash}`);

    return tx;
  }

  async getTransactionReceipt(txHash: string): Promise<any> {
    if (!this.provider) {
      throw new Error('Provider not configured');
    }

    return await this.provider.getTransactionReceipt(txHash);
  }

  async getTokenBalance(contractAddress: string, walletAddress: string): Promise<string> {
    if (!this.provider) {
      throw new Error('Provider not configured');
    }

    const PropertyTokenABI = ['function balanceOf(address) view returns (uint256)'];

    const contract = new ethers.Contract(contractAddress, PropertyTokenABI, this.provider);

    const balance = await contract.balanceOf(walletAddress);

    return balance.toString();
  }

  async getBlockNumber(): Promise<number> {
    if (!this.provider) {
      throw new Error('Provider not configured');
    }

    return await this.provider.getBlockNumber();
  }
}
