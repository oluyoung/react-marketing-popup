import { default as React, HTMLAttributes } from 'react';
import { PopoutAnimations, SharedProps } from '../../types';
export interface PopoutProps extends SharedProps {
    /** close modal on overlay click */
    closeOnOverlay?: boolean;
    /** Sets body's overflow hidden */
    lockScroll?: boolean;
    /** className for overlay element */
    overlayClassName?: string;
    /** className for content container element */
    contentClassName?: string;
    /** Props for overlay element and content container element */
    elemProps?: {
        overlayElProps?: HTMLAttributes<HTMLDivElement>;
        containerElProps?: HTMLAttributes<HTMLDivElement>;
    };
    /** Animation effect used for open and close of component */
    animation?: PopoutAnimations;
}
export declare const Popout: React.FC<PopoutProps>;
