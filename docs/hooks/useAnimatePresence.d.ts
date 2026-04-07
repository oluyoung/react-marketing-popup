export declare function useAnimatePresence({ open, animationIn, animationOut }: {
    open: boolean;
    animationIn: string;
    animationOut: string;
}): {
    isMounted: boolean;
    animationClass: string;
    handleAnimationEnd: () => void;
};
