import { describe, it, expect } from 'vitest';
import { Lyon } from '@/data/lyon';

describe('Lyon data', () => {
    it('should export Lyon location data', () => {
        expect(Lyon).toBeDefined();
    });

    it('should have correct formatted address', () => {
        expect(Lyon.formatted_address).toBe('Lyon, France');
    });

    it('should have valid coordinates', () => {
        expect(Lyon.geometry.location.lat).toBeCloseTo(45.764043, 5);
        expect(Lyon.geometry.location.lng).toBeCloseTo(4.835659, 5);
    });

    it('should have viewport bounds', () => {
        expect(Lyon.geometry.viewport).toBeDefined();
        expect(Lyon.geometry.viewport.south).toBeLessThan(Lyon.geometry.viewport.north);
        expect(Lyon.geometry.viewport.west).toBeLessThan(Lyon.geometry.viewport.east);
    });

    it('should have the correct name', () => {
        expect(Lyon.name).toBe('Lyon');
    });

    it('should have locality type', () => {
        expect(Lyon.types).toContain('locality');
    });

    it('should have website', () => {
        expect(Lyon.website).toBe('http://www.lyon.fr/');
    });
});
