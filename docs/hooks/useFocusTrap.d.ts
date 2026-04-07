/**
 * useFocusTrap
 * Traps focus within the given container while active.
 *
 * @param active Whether the focus trap is enabled
 * @returns a ref to attach to the container element
 */
export declare function useFocusTrap<T extends HTMLElement>(active: boolean): import('react').RefObject<T | null>;
