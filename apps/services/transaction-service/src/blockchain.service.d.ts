export declare class BlockchainService {
    private provider;
    private wallet;
    constructor();
    private initializeBlockchain;
    purchaseTokens(contractAddress: string, tokenAmount: number, totalPrice: number): Promise<any>;
    transferTokens(contractAddress: string, toAddress: string, tokenAmount: number): Promise<any>;
    getTransactionReceipt(txHash: string): Promise<any>;
    getTokenBalance(contractAddress: string, walletAddress: string): Promise<string>;
    getBlockNumber(): Promise<number>;
}
//# sourceMappingURL=blockchain.service.d.ts.map