import { OnModuleInit } from '@nestjs/common';
export declare class EventListenerService implements OnModuleInit {
    private provider;
    private contracts;
    onModuleInit(): void;
    private initializeProvider;
    private setupEventListeners;
    private listenToPropertyEvents;
    checkForNewProperties(): Promise<void>;
    checkPendingTransactions(): Promise<void>;
}
//# sourceMappingURL=event-listener.service.d.ts.map