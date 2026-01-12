import { describe, it, expect, vi, beforeEach } from 'vitest';

// We need to mock the environment module
vi.mock('@/lib/environment', () => ({
    API_BASE_URL: '',
}));

describe('apiConfig', () => {
    describe('getApiUrl', () => {
        describe('with relative paths (no API_BASE_URL)', () => {
            beforeEach(() => {
                vi.resetModules();
            });

            it('should return relative API path with leading slash', async () => {
                vi.doMock('@/lib/environment', () => ({ API_BASE_URL: '' }));
                const { getApiUrl } = await import('@/lib/apiConfig');
                expect(getApiUrl('/vehicles')).toBe('/api/vehicles');
            });

            it('should add leading slash if missing', async () => {
                vi.doMock('@/lib/environment', () => ({ API_BASE_URL: '' }));
                const { getApiUrl } = await import('@/lib/apiConfig');
                expect(getApiUrl('vehicles')).toBe('/api/vehicles');
            });

            it('should not duplicate /api prefix', async () => {
                vi.doMock('@/lib/environment', () => ({ API_BASE_URL: '' }));
                const { getApiUrl } = await import('@/lib/apiConfig');
                expect(getApiUrl('/api/vehicles')).toBe('/api/vehicles');
            });

            it('should handle empty path', async () => {
                vi.doMock('@/lib/environment', () => ({ API_BASE_URL: '' }));
                const { getApiUrl } = await import('@/lib/apiConfig');
                expect(getApiUrl('')).toBe('/api');
            });
        });

        describe('with absolute base URL', () => {
            it('should build absolute URL', async () => {
                vi.doMock('@/lib/environment', () => ({ API_BASE_URL: 'https://example.com' }));
                vi.resetModules();
                const { getApiUrl } = await import('@/lib/apiConfig');
                expect(getApiUrl('/vehicles')).toBe('https://example.com/api/vehicles');
            });

            it('should handle base URL with trailing slash', async () => {
                vi.doMock('@/lib/environment', () => ({ API_BASE_URL: 'https://example.com/' }));
                vi.resetModules();
                const { getApiUrl } = await import('@/lib/apiConfig');
                expect(getApiUrl('/vehicles')).toBe('https://example.com/api/vehicles');
            });
        });
    });

    describe('getApiBaseUrl', () => {
        it('should return window.location.origin when API_BASE_URL is empty', async () => {
            vi.doMock('@/lib/environment', () => ({ API_BASE_URL: '' }));
            vi.resetModules();
            
            // Mock window.location.origin
            const originalLocation = window.location;
            Object.defineProperty(window, 'location', {
                value: { origin: 'http://localhost:3000' },
                writable: true,
            });

            const { getApiBaseUrl } = await import('@/lib/apiConfig');
            expect(getApiBaseUrl()).toBe('http://localhost:3000');

            // Restore
            Object.defineProperty(window, 'location', {
                value: originalLocation,
                writable: true,
            });
        });

        it('should return API_BASE_URL when set', async () => {
            vi.doMock('@/lib/environment', () => ({ API_BASE_URL: 'https://api.example.com' }));
            vi.resetModules();
            const { getApiBaseUrl } = await import('@/lib/apiConfig');
            expect(getApiBaseUrl()).toBe('https://api.example.com');
        });
    });
});
