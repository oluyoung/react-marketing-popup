export declare function useScrollTrigger({ percent, onOpenChange, }: {
    percent?: number | undefined;
    onOpenChange?: ((_value: boolean) => void) | undefined;
}): readonly [boolean, import('react').Dispatch<import('react').SetStateAction<boolean>>];
