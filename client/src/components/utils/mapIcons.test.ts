import { describe, it, expect } from 'vitest';
import { normalizeType, getIncidentIconUrl } from '@/components/utils/mapIcons';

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

    describe('getIncidentIconUrl', () => {
        it('should return building fire icon for building_fire type', () => {
            const url = getIncidentIconUrl('building_fire');
            expect(url).toContain('building');
        });

        it('should return building fire icon for "building fire" type', () => {
            const url = getIncidentIconUrl('building fire');
            expect(url).toContain('building');
        });

        it('should return a valid URL for fire type', () => {
            const url = getIncidentIconUrl('fire');
            expect(url).toBeDefined();
            expect(typeof url).toBe('string');
        });

        it('should return a valid URL for unknown types (default)', () => {
            const url = getIncidentIconUrl('unknown');
            expect(url).toBeDefined();
            expect(typeof url).toBe('string');
        });

        it('should return a valid URL for undefined', () => {
            const url = getIncidentIconUrl(undefined);
            expect(url).toBeDefined();
            expect(typeof url).toBe('string');
        });

        it('should handle case insensitivity', () => {
            const url = getIncidentIconUrl('FIRE');
            expect(url).toBeDefined();
            expect(typeof url).toBe('string');
        });
    });
});
