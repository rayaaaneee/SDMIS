import { describe, it, expect, vi } from 'vitest';
import {
    getClientRoles,
    hasRole,
    hasAnyRole,
    hasAllRoles,
    type KeycloakTokenParsed,
} from '@/auth/roles';

// Mock keycloak
vi.mock('@/auth/keycloak', () => ({
    default: {
        tokenParsed: null,
    },
}));

// Mock environment
vi.mock('@/lib/environment', () => ({
    getClientId: () => 'test-client',
}));

describe('roles', () => {
    const mockToken: KeycloakTokenParsed = {
        resource_access: {
            'test-client': {
                roles: ['admin', 'user', 'manager'],
            },
            'other-client': {
                roles: ['other-role'],
            },
        },
        preferred_username: 'testuser',
        email: 'test@example.com',
    };

    describe('getClientRoles', () => {
        it('should return roles for the specified client', () => {
            const roles = getClientRoles(mockToken, 'test-client');
            expect(roles).toEqual(['admin', 'user', 'manager']);
        });

        it('should return roles for a different client', () => {
            const roles = getClientRoles(mockToken, 'other-client');
            expect(roles).toEqual(['other-role']);
        });

        it('should return empty array if client does not exist', () => {
            const roles = getClientRoles(mockToken, 'nonexistent-client');
            expect(roles).toEqual([]);
        });

        it('should return empty array if token is undefined', () => {
            const roles = getClientRoles(undefined, 'test-client');
            expect(roles).toEqual([]);
        });

        it('should return empty array if resource_access is undefined', () => {
            const tokenWithoutRoles: KeycloakTokenParsed = {};
            const roles = getClientRoles(tokenWithoutRoles, 'test-client');
            expect(roles).toEqual([]);
        });

        it('should return empty array if roles array is undefined', () => {
            const tokenWithEmptyAccess: KeycloakTokenParsed = {
                resource_access: {
                    'test-client': {},
                },
            };
            const roles = getClientRoles(tokenWithEmptyAccess, 'test-client');
            expect(roles).toEqual([]);
        });
    });

    describe('hasRole', () => {
        it('should return true if user has the role', () => {
            expect(hasRole('admin', mockToken, 'test-client')).toBe(true);
            expect(hasRole('user', mockToken, 'test-client')).toBe(true);
        });

        it('should return false if user does not have the role', () => {
            expect(hasRole('superadmin', mockToken, 'test-client')).toBe(false);
        });

        it('should return false if token is undefined', () => {
            expect(hasRole('admin', undefined, 'test-client')).toBe(false);
        });
    });

    describe('hasAnyRole', () => {
        it('should return true if user has at least one role', () => {
            expect(hasAnyRole(['admin', 'superadmin'], mockToken, 'test-client')).toBe(true);
            expect(hasAnyRole(['user', 'guest'], mockToken, 'test-client')).toBe(true);
        });

        it('should return false if user has none of the roles', () => {
            expect(hasAnyRole(['superadmin', 'guest'], mockToken, 'test-client')).toBe(false);
        });

        it('should return false for empty roles array', () => {
            expect(hasAnyRole([], mockToken, 'test-client')).toBe(false);
        });
    });

    describe('hasAllRoles', () => {
        it('should return true if user has all roles', () => {
            expect(hasAllRoles(['admin', 'user'], mockToken, 'test-client')).toBe(true);
            expect(hasAllRoles(['admin'], mockToken, 'test-client')).toBe(true);
        });

        it('should return false if user is missing any role', () => {
            expect(hasAllRoles(['admin', 'superadmin'], mockToken, 'test-client')).toBe(false);
        });

        it('should return true for empty roles array', () => {
            expect(hasAllRoles([], mockToken, 'test-client')).toBe(true);
        });
    });
});
