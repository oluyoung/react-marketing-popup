export declare function usePersistence(key: string): {
    hasSeen: () => boolean;
    markSeen: () => void;
    clear: () => void;
};
