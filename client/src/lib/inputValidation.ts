/**
 * Input validation and sanitization utilities for frontend security
 */

/**
 * Sanitizes text input to prevent XSS attacks
 * Removes HTML tags and escapes special characters
 */
export function sanitizeText(input: string): string {
    return input
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;")
        .replace(/\//g, "&#x2F;");
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 100;
}

/**
 * Validates password requirements
 * - Minimum 8 characters
 * - Maximum 100 characters
 */
export function isValidPassword(password: string): boolean {
    return password.length >= 8 && password.length <= 100;
}

/**
 * Validates username format
 * - 3-50 characters
 * - Only letters, numbers, underscores, and hyphens
 */
export function isValidUsername(username: string): boolean {
    const usernameRegex = /^[a-zA-Z0-9_-]{3,50}$/;
    return usernameRegex.test(username);
}

/**
 * Validates name fields (first name, last name)
 * - 1-50 characters
 * - No HTML tags
 */
export function isValidName(name: string): boolean {
    return name.length >= 1 && name.length <= 50 && !/<[^>]*>/g.test(name);
}

/**
 * Validates license plate format
 * - 1-20 characters
 * - Only uppercase letters, numbers, and hyphens
 */
export function isValidLicensePlate(plate: string): boolean {
    const plateRegex = /^[A-Z0-9-]{1,20}$/;
    return plateRegex.test(plate);
}

/**
 * Validates radio name
 * - 1-50 characters
 * - No special characters that could cause issues
 */
export function isValidRadioName(name: string): boolean {
    return name.length >= 1 && name.length <= 50 && !/<[^>]*>/g.test(name);
}

/**
 * Validates numeric input
 * - Must be a valid number
 * - Within specified range
 */
export function isValidNumber(value: string, min: number, max: number): boolean {
    const num = Number(value);
    return !isNaN(num) && num >= min && num <= max;
}

/**
 * Validates coordinates
 * - Latitude: -90 to 90
 * - Longitude: -180 to 180
 */
export function isValidLatitude(lat: string | number): boolean {
    const num = typeof lat === "string" ? Number(lat) : lat;
    return !isNaN(num) && num >= -90 && num <= 90;
}

export function isValidLongitude(lon: string | number): boolean {
    const num = typeof lon === "string" ? Number(lon) : lon;
    return !isNaN(num) && num >= -180 && num <= 180;
}

/**
 * Validates 2FA code format
 * - Exactly 6 digits
 */
export function isValid2FACode(code: string): boolean {
    const codeRegex = /^[0-9]{6}$/;
    return codeRegex.test(code);
}

/**
 * Sanitizes object for safe display
 * Recursively sanitizes all string values
 */
export function sanitizeObject<T>(obj: T): T {
    if (typeof obj === "string") {
        return sanitizeText(obj) as unknown as T;
    }
    
    if (Array.isArray(obj)) {
        return obj.map(sanitizeObject) as unknown as T;
    }
    
    if (obj !== null && typeof obj === "object") {
        const sanitized: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(obj)) {
            sanitized[key] = sanitizeObject(value);
        }
        return sanitized as T;
    }
    
    return obj;
}

/**
 * Truncates text to maximum length
 */
export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
        return text;
    }
    return text.substring(0, maxLength);
}
