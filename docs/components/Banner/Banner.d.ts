import { default as React, HTMLAttributes } from 'react';
import { AnimationPositions, Animations, SharedProps } from '../../types';
export interface BannerProps extends SharedProps {
    /** Direction from which the banner comes in */
    position?: AnimationPositions;
    /** Animation used for open and close of component */
    animation?: Animations;
    /** className for root element */
    containerClassName?: string;
    /** className for content container element */
    contentClassName?: string;
    /** Props for root element and content container element */
    elemProps?: {
        containerElProps?: HTMLAttributes<HTMLDivElement>;
        contentElProps?: HTMLAttributes<HTMLDivElement>;
    };
}
export declare const Banner: React.FC<BannerProps>;
