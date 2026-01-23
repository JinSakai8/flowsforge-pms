/**
 * Validation utilities for user inputs
 * 
 * Moduł zawiera funkcje walidacyjne dla formularzy oraz klasę limitującą częstotliwość akcji.
 * Zapewnia spójność reguł bezpieczeństwa w całej aplikacji.
 * 
 * @module validation
 */

/**
 * interface for password validation result
 */
export interface PasswordValidationResult {
    /** True if password meets all criteria */
    isValid: boolean;
    /** Array of error messages in Polish explaining what criteria failed */
    errors: string[];
}

/**
 * Validates password strength against security policies
 * 
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter [A-Z]
 * - At least one lowercase letter [a-z]
 * - At least one number [0-9]
 * 
 * @param {string} password - The password string to validate
 * @returns {PasswordValidationResult} Object containing validation status and errors
 * 
 * @example
 * ```ts
 * const result = validatePassword('Weak1');
 * if (!result.isValid) console.log(result.errors);
 * ```
 */
export function validatePassword(password: string): PasswordValidationResult {
    const errors: string[] = [];

    if (password.length < 8) {
        errors.push('Hasło musi mieć co najmniej 8 znaków');
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('Hasło musi zawierać co najmniej jedną wielką literę');
    }

    if (!/[a-z]/.test(password)) {
        errors.push('Hasło musi zawierać co najmniej jedną małą literę');
    }

    if (!/[0-9]/.test(password)) {
        errors.push('Hasło musi zawierać co najmniej jedną cyfrę');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validates email format using regex
 * 
 * @param {string} email - Email address to validate
 * @returns {boolean} True if email format is valid
 * 
 * @example
 * ```ts
 * if (validateEmail('test@example.com')) { ... }
 * ```
 */
export function validateEmail(email: string): boolean {
    // Simple but effective email regex that disallows spaces and requires @ and dot
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Sanitizes string input to prevent basic XSS and injection
 * 
 * Note: React automatically escapes content in JSX, but this is useful 
 * for data processing before sending to API if needed.
 * 
 * @param {string} input - Raw input string
 * @returns {string} Sanitized string (trimmed, no tags, max length 500)
 */
export function sanitizeInput(input: string): string {
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove < and > to prevent tag injection
        .substring(0, 500); // Limit length to prevent buffer overflow issues
}

/**
 * Rate limiting helper for client-side protection
 * Prevents abuse of sensitive actions like login or sign up
 * 
 * Implements a sliding window algorithm.
 */
export class RateLimiter {
    private attempts: number[] = [];
    private readonly maxAttempts: number;
    private readonly windowMs: number;

    /**
     * Creates a new RateLimiter instance
     * 
     * @param maxAttempts - Maximum number of allowed actions (default: 5)
     * @param windowMs - Time window in milliseconds (default: 60000 = 1 min)
     */
    constructor(maxAttempts: number = 5, windowMs: number = 60000) {
        this.maxAttempts = maxAttempts;
        this.windowMs = windowMs;
    }

    /**
     * Checks if a new attempt is allowed without recording it
     * Automatically cleans up expired attempts
     * 
     * @returns {boolean} True if under limit
     */
    canAttempt(): boolean {
        const now = Date.now();
        // Remove old attempts outside the window
        this.attempts = this.attempts.filter(time => now - time < this.windowMs);
        return this.attempts.length < this.maxAttempts;
    }

    /**
     * Records a new attempt at the current time
     */
    recordAttempt(): void {
        this.attempts.push(Date.now());
    }

    /**
     * Calculates time remaining until the oldest attempt expires
     * Useful for showing "Try again in X seconds" messages
     * 
     * @returns {number} Remaining milliseconds, or 0 if no wait needed
     */
    getRemainingTime(): number {
        if (this.attempts.length === 0) return 0;
        const oldestAttempt = Math.min(...this.attempts);
        const timeElapsed = Date.now() - oldestAttempt;
        return Math.max(0, this.windowMs - timeElapsed);
    }

    /**
     * Resets all recorded attempts (e.g. after successful login)
     */
    reset(): void {
        this.attempts = [];
    }
}
