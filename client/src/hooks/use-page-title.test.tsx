import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePageTitle } from '@/hooks/use-page-title';

describe('usePageTitle', () => {
    const originalTitle = document.title;

    beforeEach(() => {
        document.title = 'Original Title';
    });

    afterEach(() => {
        document.title = originalTitle;
    });

    it('should set document title with SDMIS suffix', () => {
        renderHook(() => usePageTitle('Dashboard'));
        
        expect(document.title).toBe('Dashboard | SDMIS');
    });

    it('should update title when title prop changes', () => {
        const { rerender } = renderHook(
            ({ title }) => usePageTitle(title),
            { initialProps: { title: 'Page 1' } }
        );
        
        expect(document.title).toBe('Page 1 | SDMIS');
        
        rerender({ title: 'Page 2' });
        
        expect(document.title).toBe('Page 2 | SDMIS');
    });

    it('should restore previous title on unmount', () => {
        const { unmount } = renderHook(() => usePageTitle('Test Page'));
        
        expect(document.title).toBe('Test Page | SDMIS');
        
        unmount();
        
        expect(document.title).toBe('Original Title');
    });

    it('should handle special characters in title', () => {
        renderHook(() => usePageTitle('Véhicules & Équipements'));
        
        expect(document.title).toBe('Véhicules & Équipements | SDMIS');
    });

    it('should handle empty title with SDMIS suffix', () => {
        renderHook(() => usePageTitle(''));
        
        // Empty title still gets the SDMIS suffix
        expect(document.title).toContain('SDMIS');
    });
});
