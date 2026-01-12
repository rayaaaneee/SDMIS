import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePagination } from '@/hooks/use-pagination';

describe('usePagination', () => {
    describe('initialization', () => {
        it('should initialize with default values', () => {
            const { result } = renderHook(() => usePagination());
            
            expect(result.current.page).toBe(0);
            expect(result.current.rowsPerPage).toBe(10);
        });

        it('should initialize with custom rowsPerPage', () => {
            const { result } = renderHook(() => usePagination(25));
            
            expect(result.current.page).toBe(0);
            expect(result.current.rowsPerPage).toBe(25);
        });
    });

    describe('handleChangePage', () => {
        it('should update page correctly', () => {
            const { result } = renderHook(() => usePagination());
            
            act(() => {
                result.current.handleChangePage(null, 5);
            });
            
            expect(result.current.page).toBe(5);
        });
    });

    describe('handleChangeRowsPerPage', () => {
        it('should update rowsPerPage and reset page to 0', () => {
            const { result } = renderHook(() => usePagination());
            
            // First, change page
            act(() => {
                result.current.handleChangePage(null, 3);
            });
            expect(result.current.page).toBe(3);
            
            // Then change rows per page
            act(() => {
                const event = { target: { value: '25' } } as React.ChangeEvent<HTMLInputElement>;
                result.current.handleChangeRowsPerPage(event);
            });
            
            expect(result.current.rowsPerPage).toBe(25);
            expect(result.current.page).toBe(0); // Should reset to 0
        });
    });

    describe('resetPage', () => {
        it('should reset page to 0', () => {
            const { result } = renderHook(() => usePagination());
            
            act(() => {
                result.current.handleChangePage(null, 5);
            });
            expect(result.current.page).toBe(5);
            
            act(() => {
                result.current.resetPage();
            });
            
            expect(result.current.page).toBe(0);
        });
    });

    describe('paginateData', () => {
        const testData = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'];

        it('should return first page of data', () => {
            const { result } = renderHook(() => usePagination(5));
            
            const paginatedData = result.current.paginateData(testData);
            
            expect(paginatedData).toEqual(['a', 'b', 'c', 'd', 'e']);
        });

        it('should return second page of data', () => {
            const { result } = renderHook(() => usePagination(5));
            
            act(() => {
                result.current.handleChangePage(null, 1);
            });
            
            const paginatedData = result.current.paginateData(testData);
            
            expect(paginatedData).toEqual(['f', 'g', 'h', 'i', 'j']);
        });

        it('should return partial page at the end', () => {
            const { result } = renderHook(() => usePagination(5));
            
            act(() => {
                result.current.handleChangePage(null, 2);
            });
            
            const paginatedData = result.current.paginateData(testData);
            
            expect(paginatedData).toEqual(['k', 'l']);
        });

        it('should handle empty array', () => {
            const { result } = renderHook(() => usePagination());
            
            const paginatedData = result.current.paginateData([]);
            
            expect(paginatedData).toEqual([]);
        });

        it('should work with different data types', () => {
            const { result } = renderHook(() => usePagination(2));
            const objectData = [{ id: 1 }, { id: 2 }, { id: 3 }];
            
            const paginatedData = result.current.paginateData(objectData);
            
            expect(paginatedData).toEqual([{ id: 1 }, { id: 2 }]);
        });
    });
});
