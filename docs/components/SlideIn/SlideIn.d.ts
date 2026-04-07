import { default as React, ComponentProps, HTMLAttributes } from 'react';
import { AnimationPositions, Animations, SharedProps } from '../../types';
export interface SlideInProps extends SharedProps {
    /** Direction from which the panel slides in */
    position?: Omit<AnimationPositions, 'top' | 'bottom'>;
    /** Animation used for open and close of component */
    animation?: Animations;
    /** className for root element */
    wrapperClassName?: string;
    /** className for container element */
    containerClassName?: string;
    /** className for content container element */
    contentClassName?: string;
    /** Props for root element and content container element */
    elemProps?: {
        wrapperElProps?: ComponentProps<'div'>;
        containerElProps?: HTMLAttributes<HTMLDivElement>;
        contentElProps?: HTMLAttributes<HTMLDivElement>;
    };
}
export declare const SlideIn: React.FC<SlideInProps>;
