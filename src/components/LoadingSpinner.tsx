/**
 * LoadingSpinner Component
 * 
 * Reusable component for displaying loading states.
 * Uses Tailwind CSS for styling and animations.
 * 
 * Features:
 * - Scalable size via props
 * - Configurable color
 * - Accessible (ARIA role and label)
 * 
 * @component
 * @example
 * ```tsx
 * <LoadingSpinner size="lg" />
 * ```
 */

import { type ReactElement } from 'react';

interface LoadingSpinnerProps {
    /** Size of the spinner: 'sm' (16px), 'md' (24px), 'lg' (32px), 'xl' (40px) */
    size?: 'sm' | 'md' | 'lg' | 'xl';
    /** Tailwind color class override (default: 'border-teal-400') */
    color?: string;
    /** Optional accessible label (default: 'Ładowanie...') */
    label?: string;
}

export default function LoadingSpinner({
    size = 'md',
    color = 'border-teal-400',
    label = 'Ładowanie...'
}: LoadingSpinnerProps): ReactElement {

    // Map size names to pixel dimensions/tailwind classes
    const sizeClasses = {
        sm: 'h-4 w-4 border-2',
        md: 'h-8 w-8 border-b-2',
        lg: 'h-12 w-12 border-b-2',
        xl: 'h-16 w-16 border-b-4'
    };

    return (
        <div
            className="flex items-center justify-center min-h-[50vh]"
            role="status"
            aria-label={label}
        >
            <div
                className={`animate-spin rounded-full ${sizeClasses[size]} ${color}`}
            ></div>
            <span className="sr-only">{label}</span>
        </div>
    );
}
