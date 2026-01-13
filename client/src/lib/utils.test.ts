import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('utils', () => {
    describe('cn (classname utility)', () => {
        it('should merge class names', () => {
            expect(cn('foo', 'bar')).toBe('foo bar');
        });

        it('should handle conditional classes', () => {
            const condition1 = true;
            const condition2 = false;
            expect(cn('base', condition1 && 'active', condition2 && 'inactive')).toBe('base active');
        });

        it('should handle undefined and null', () => {
            expect(cn('foo', undefined, null, 'bar')).toBe('foo bar');
        });

        it('should handle empty strings', () => {
            expect(cn('foo', '', 'bar')).toBe('foo bar');
        });

        it('should merge tailwind classes correctly', () => {
            // twMerge should handle conflicting classes
            expect(cn('p-4', 'p-2')).toBe('p-2');
            expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
        });

        it('should handle arrays', () => {
            expect(cn(['foo', 'bar'])).toBe('foo bar');
        });

        it('should handle objects', () => {
            expect(cn({ foo: true, bar: false, baz: true })).toBe('foo baz');
        });

        it('should handle complex combinations', () => {
            expect(cn(
                'base',
                ['array-class'],
                { 'object-true': true, 'object-false': false },
                undefined,
                'final'
            )).toBe('base array-class object-true final');
        });
    });
});
