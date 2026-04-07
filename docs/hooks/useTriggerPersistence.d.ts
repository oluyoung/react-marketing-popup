type Props = {
    id: string;
    open: boolean;
    fired: boolean;
    isOk?: boolean;
};
export declare const useTriggerPersistence: ({ id, open, fired, isOk }: Props) => {
    hasSeen: () => boolean;
    markSeen: () => void;
    clear: () => void;
};
export {};
