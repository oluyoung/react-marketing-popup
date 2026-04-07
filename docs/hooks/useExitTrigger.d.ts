type Options = {
    topZonePx?: number;
    delayMs?: number;
    once?: boolean;
    onOpenChange: (value: boolean) => void;
};
export declare function useExitTrigger(opts?: Options): readonly [boolean, import('react').Dispatch<import('react').SetStateAction<boolean>>];
export {};
