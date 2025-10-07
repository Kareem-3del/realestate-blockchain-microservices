import { ethers } from 'ethers';
export declare class BlockchainService {
    private provider;
    private wallet;
    private factoryContract;
    constructor();
    private initializeBlockchain;
    deployPropertyToken(property: any): Promise<{
        contractAddress: string;
        tokenSymbol: string;
    }>;
    getTokenContract(contractAddress: string): Promise<ethers.Contract>;
    private generateTokenSymbol;
    getWalletBalance(): Promise<string>;
    getGasPrice(): Promise<string>;
}
//# sourceMappingURL=blockchain.service.d.ts.map