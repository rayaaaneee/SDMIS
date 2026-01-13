import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AuthContext, type AuthContextType } from '@/contexts/auth/auth-context';
import { useAuth } from '@/hooks/use-auth';

describe('useAuth', () => {
    const createWrapper = (contextValue: AuthContextType) => {
        return ({ children }: { children: React.ReactNode }) => (
            <AuthContext.Provider value={contextValue}>
                {children}
            </AuthContext.Provider>
        );
    };

    const mockAuthContext: AuthContextType = {
        isAuthenticated: true,
        check2FAStatus: vi.fn().mockResolvedValue(undefined),
        isLoading: false,
        token: 'mock-token',
        user: {
            username: 'testuser',
            email: 'test@example.com',
            name: 'Test User',
        },
        login: vi.fn(),
        logout: vi.fn(),
        refreshUser: vi.fn().mockResolvedValue(undefined),
        requires2FA: false,
        is2FAVerified: false,
        complete2FA: vi.fn(),
    };

    it('should throw error when used outside AuthProvider', () => {
        expect(() => {
            renderHook(() => useAuth());
        }).toThrow('useAuth must be used within an AuthProvider');
    });

    it('should return context value when used inside provider', () => {
        const { result } = renderHook(() => useAuth(), {
            wrapper: createWrapper(mockAuthContext),
        });

        expect(result.current.isAuthenticated).toBe(true);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.token).toBe('mock-token');
        expect(result.current.user?.email).toBe('test@example.com');
    });

    it('should call login function', () => {
        const login = vi.fn();
        const { result } = renderHook(() => useAuth(), {
            wrapper: createWrapper({ ...mockAuthContext, login }),
        });

        act(() => {
            result.current.login();
        });

        expect(login).toHaveBeenCalled();
    });

    it('should call logout function', () => {
        const logout = vi.fn();
        const { result } = renderHook(() => useAuth(), {
            wrapper: createWrapper({ ...mockAuthContext, logout }),
        });

        act(() => {
            result.current.logout();
        });

        expect(logout).toHaveBeenCalled();
    });

    it('should call refreshUser function', async () => {
        const refreshUser = vi.fn().mockResolvedValue(undefined);
        const { result } = renderHook(() => useAuth(), {
            wrapper: createWrapper({ ...mockAuthContext, refreshUser }),
        });

        await act(async () => {
            await result.current.refreshUser();
        });

        expect(refreshUser).toHaveBeenCalled();
    });

    it('should handle unauthenticated state', () => {
        const unauthenticatedContext: AuthContextType = {
            ...mockAuthContext,
            isAuthenticated: false,
            token: null,
            user: null,
        };

        const { result } = renderHook(() => useAuth(), {
            wrapper: createWrapper(unauthenticatedContext),
        });

        expect(result.current.isAuthenticated).toBe(false);
        expect(result.current.token).toBeNull();
        expect(result.current.user).toBeNull();
    });

    it('should handle loading state', () => {
        const loadingContext: AuthContextType = {
            ...mockAuthContext,
            isLoading: true,
        };

        const { result } = renderHook(() => useAuth(), {
            wrapper: createWrapper(loadingContext),
        });

        expect(result.current.isLoading).toBe(true);
    });
});
