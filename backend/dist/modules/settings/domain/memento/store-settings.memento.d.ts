export interface StoreSettingsSnapshot {
    name: string;
    businessName: string | null;
    ruc: string | null;
    contactEmail: string | null;
    phone: string | null;
    address: string | null;
    taxPercentage: string;
    logoUrl: string | null;
    status: string;
}
export declare class StoreSettingsMemento {
    readonly capturedAt: Date;
    private readonly state;
    constructor(state: StoreSettingsSnapshot);
    getState(): StoreSettingsSnapshot;
}
export declare class ConfigHistoryCaretaker {
    private readonly history;
    private readonly maxSnapshots;
    save(snapshot: StoreSettingsSnapshot): StoreSettingsMemento;
    popLatest(): StoreSettingsMemento | undefined;
    listHistory(): Array<{
        capturedAt: string;
        state: StoreSettingsSnapshot;
    }>;
}
