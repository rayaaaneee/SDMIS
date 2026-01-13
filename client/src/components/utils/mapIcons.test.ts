import { describe, it, expect } from 'vitest';
import { normalizeType } from '@/components/utils/mapIcons';

describe('mapIcons', () => {
    describe('normalizeType', () => {
        it('should lowercase the type', () => {
            expect(normalizeType('FIRE')).toBe('fire');
            expect(normalizeType('Building Fire')).toBe('building_fire');
        });

        it('should trim whitespace', () => {
            expect(normalizeType('  fire  ')).toBe('fire');
        });

        it('should replace spaces with underscores', () => {
            expect(normalizeType('building fire')).toBe('building_fire');
            expect(normalizeType('multi word type')).toBe('multi_word_type');
        });

        it('should handle multiple spaces', () => {
            expect(normalizeType('building   fire')).toBe('building_fire');
        });

        it('should handle undefined', () => {
            expect(normalizeType(undefined)).toBe('');
        });

        it('should handle empty string', () => {
            expect(normalizeType('')).toBe('');
        });
    });

});