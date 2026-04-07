export declare function useInactivityTrigger({ ms, onOpenChange, }: {
    ms?: number | undefined;
    onOpenChange?: ((_value: boolean) => void) | undefined;
}): readonly [boolean, import('react').Dispatch<import('react').SetStateAction<boolean>>];
