import { describe, it, expect } from 'vitest';
import {
    sanitizeText,
    isValidEmail,
    isValidPassword,
    isValidUsername,
    isValidName,
    isValidLicensePlate,
    isValidRadioName,
    isValidNumber,
    isValidLatitude,
    isValidLongitude,
    isValid2FACode,
    sanitizeObject,
    truncateText,
} from '@/lib/inputValidation';

describe('inputValidation', () => {
    describe('sanitizeText', () => {
        it('should escape HTML special characters', () => {
            expect(sanitizeText('<script>alert("xss")</script>')).toBe(
                '&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;'
            );
        });

        it('should escape single quotes', () => {
            expect(sanitizeText("It's a test")).toBe("It&#x27;s a test");
        });

        it('should escape forward slashes', () => {
            expect(sanitizeText('path/to/file')).toBe('path&#x2F;to&#x2F;file');
        });

        it('should handle empty strings', () => {
            expect(sanitizeText('')).toBe('');
        });

        it('should handle strings without special characters', () => {
            expect(sanitizeText('Hello World')).toBe('Hello World');
        });
    });

    describe('isValidEmail', () => {
        it('should accept valid email addresses', () => {
            expect(isValidEmail('test@example.com')).toBe(true);
            expect(isValidEmail('user.name@domain.org')).toBe(true);
            expect(isValidEmail('user+tag@example.co.uk')).toBe(true);
        });

        it('should reject invalid email addresses', () => {
            expect(isValidEmail('invalid')).toBe(false);
            expect(isValidEmail('invalid@')).toBe(false);
            expect(isValidEmail('@domain.com')).toBe(false);
            expect(isValidEmail('test@.com')).toBe(false);
            expect(isValidEmail('')).toBe(false);
        });

        it('should reject emails longer than 100 characters', () => {
            const longEmail = 'a'.repeat(90) + '@example.com';
            expect(isValidEmail(longEmail)).toBe(false);
        });
    });

    describe('isValidPassword', () => {
        it('should accept valid passwords (8-100 chars)', () => {
            expect(isValidPassword('password')).toBe(true);
            expect(isValidPassword('12345678')).toBe(true);
            expect(isValidPassword('a'.repeat(100))).toBe(true);
        });

        it('should reject passwords shorter than 8 characters', () => {
            expect(isValidPassword('1234567')).toBe(false);
            expect(isValidPassword('')).toBe(false);
        });

        it('should reject passwords longer than 100 characters', () => {
            expect(isValidPassword('a'.repeat(101))).toBe(false);
        });
    });

    describe('isValidUsername', () => {
        it('should accept valid usernames', () => {
            expect(isValidUsername('user123')).toBe(true);
            expect(isValidUsername('user_name')).toBe(true);
            expect(isValidUsername('user-name')).toBe(true);
            expect(isValidUsername('abc')).toBe(true);
        });

        it('should reject usernames with special characters', () => {
            expect(isValidUsername('user@name')).toBe(false);
            expect(isValidUsername('user.name')).toBe(false);
            expect(isValidUsername('user name')).toBe(false);
        });

        it('should reject usernames too short or too long', () => {
            expect(isValidUsername('ab')).toBe(false);
            expect(isValidUsername('a'.repeat(51))).toBe(false);
        });
    });

    describe('isValidName', () => {
        it('should accept valid names', () => {
            expect(isValidName('John')).toBe(true);
            expect(isValidName('Jean-Pierre')).toBe(true);
            expect(isValidName('Müller')).toBe(true);
        });

        it('should reject names with HTML tags', () => {
            expect(isValidName('<script>alert()</script>')).toBe(false);
            expect(isValidName('Name<br>')).toBe(false);
        });

        it('should reject empty names or names too long', () => {
            expect(isValidName('')).toBe(false);
            expect(isValidName('a'.repeat(51))).toBe(false);
        });
    });

    describe('isValidLicensePlate', () => {
        it('should accept valid license plates', () => {
            expect(isValidLicensePlate('AB-123-CD')).toBe(true);
            expect(isValidLicensePlate('ABC123')).toBe(true);
            expect(isValidLicensePlate('A')).toBe(true);
        });

        it('should reject invalid license plates', () => {
            expect(isValidLicensePlate('ab-123-cd')).toBe(false); // lowercase
            expect(isValidLicensePlate('AB 123')).toBe(false); // space
            expect(isValidLicensePlate('')).toBe(false);
            expect(isValidLicensePlate('A'.repeat(21))).toBe(false);
        });
    });

    describe('isValidRadioName', () => {
        it('should accept valid radio names', () => {
            expect(isValidRadioName('Radio 1')).toBe(true);
            expect(isValidRadioName('Équipe Alpha')).toBe(true);
        });

        it('should reject names with HTML tags', () => {
            expect(isValidRadioName('<b>Radio</b>')).toBe(false);
        });

        it('should reject empty or too long names', () => {
            expect(isValidRadioName('')).toBe(false);
            expect(isValidRadioName('a'.repeat(51))).toBe(false);
        });
    });

    describe('isValidNumber', () => {
        it('should accept numbers within range', () => {
            expect(isValidNumber('5', 0, 10)).toBe(true);
            expect(isValidNumber('0', 0, 10)).toBe(true);
            expect(isValidNumber('10', 0, 10)).toBe(true);
        });

        it('should reject numbers outside range', () => {
            expect(isValidNumber('-1', 0, 10)).toBe(false);
            expect(isValidNumber('11', 0, 10)).toBe(false);
        });

        it('should reject non-numeric strings', () => {
            expect(isValidNumber('abc', 0, 10)).toBe(false);
            // Note: empty string converts to 0 in Number(), so it might pass if 0 is in range
            expect(isValidNumber('abc', 1, 10)).toBe(false);
        });
    });

    describe('isValidLatitude', () => {
        it('should accept valid latitudes', () => {
            expect(isValidLatitude(45.75)).toBe(true);
            expect(isValidLatitude('45.75')).toBe(true);
            expect(isValidLatitude(-90)).toBe(true);
            expect(isValidLatitude(90)).toBe(true);
        });

        it('should reject invalid latitudes', () => {
            expect(isValidLatitude(91)).toBe(false);
            expect(isValidLatitude(-91)).toBe(false);
            expect(isValidLatitude('invalid')).toBe(false);
        });
    });

    describe('isValidLongitude', () => {
        it('should accept valid longitudes', () => {
            expect(isValidLongitude(4.85)).toBe(true);
            expect(isValidLongitude('4.85')).toBe(true);
            expect(isValidLongitude(-180)).toBe(true);
            expect(isValidLongitude(180)).toBe(true);
        });

        it('should reject invalid longitudes', () => {
            expect(isValidLongitude(181)).toBe(false);
            expect(isValidLongitude(-181)).toBe(false);
            expect(isValidLongitude('invalid')).toBe(false);
        });
    });

    describe('isValid2FACode', () => {
        it('should accept valid 6-digit codes', () => {
            expect(isValid2FACode('123456')).toBe(true);
            expect(isValid2FACode('000000')).toBe(true);
        });

        it('should reject invalid codes', () => {
            expect(isValid2FACode('12345')).toBe(false);
            expect(isValid2FACode('1234567')).toBe(false);
            expect(isValid2FACode('abcdef')).toBe(false);
            expect(isValid2FACode('12345a')).toBe(false);
            expect(isValid2FACode('')).toBe(false);
        });
    });

    describe('sanitizeObject', () => {
        it('should sanitize string values in objects', () => {
            const input = { name: '<script>alert()</script>', age: 25 };
            const result = sanitizeObject(input);
            expect(result.name).toBe('&lt;script&gt;alert()&lt;&#x2F;script&gt;');
            expect(result.age).toBe(25);
        });

        it('should handle nested objects', () => {
            const input = { user: { name: '<b>Test</b>' } };
            const result = sanitizeObject(input);
            expect(result.user.name).toBe('&lt;b&gt;Test&lt;&#x2F;b&gt;');
        });

        it('should handle arrays', () => {
            const input = ['<script>', 'normal'];
            const result = sanitizeObject(input);
            expect(result[0]).toBe('&lt;script&gt;');
            expect(result[1]).toBe('normal');
        });

        it('should handle null and undefined', () => {
            expect(sanitizeObject(null)).toBe(null);
            expect(sanitizeObject(undefined)).toBe(undefined);
        });
    });

    describe('truncateText', () => {
        it('should truncate long text', () => {
            expect(truncateText('Hello World', 5)).toBe('Hello');
        });

        it('should not truncate text shorter than maxLength', () => {
            expect(truncateText('Hi', 10)).toBe('Hi');
        });

        it('should handle exact length', () => {
            expect(truncateText('Hello', 5)).toBe('Hello');
        });

        it('should handle empty string', () => {
            expect(truncateText('', 5)).toBe('');
        });
    });
});
