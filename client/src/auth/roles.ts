import keycloak from "./keycloak";

import { getClientId } from "@/lib/environment";

/**
 * Client ID for role extraction from Keycloak token
 * Roles are located at: resource_access[CLIENT_ID].roles
 */
const CLIENT_ID = getClientId();

/**
 * Keycloak token parsed structure
 */
export interface KeycloakTokenParsed {
    resource_access?: {
        [clientId: string]: {
            roles?: string[];
        };
    };
    preferred_username?: string;
    email?: string;
    name?: string;
    given_name?: string;
    family_name?: string;
}

/**
 * Extract client roles from Keycloak token
 * @param tokenParsed - Keycloak parsed token
 * @param clientId - Client ID (default: sdmis-frontend)
 * @returns Array of role strings
 */
export const getClientRoles = (
    tokenParsed: KeycloakTokenParsed | undefined,
    clientId: string = CLIENT_ID
): string[] => {
    if (!tokenParsed?.resource_access?.[clientId]?.roles) {
        return [];
    }
    return tokenParsed.resource_access[clientId].roles || [];
};

/**
 * Check if user has a specific role
 * @param role - Role name to check
 * @param tokenParsed - Keycloak parsed token (optional, uses keycloak.tokenParsed by default)
 * @param clientId - Client ID (default: sdmis-frontend)
 * @returns true if user has the role
 */
export const hasRole = (
    role: string,
    tokenParsed?: KeycloakTokenParsed,
    clientId: string = CLIENT_ID
): boolean => {
    const token = tokenParsed || (keycloak.tokenParsed as KeycloakTokenParsed);
    const roles = getClientRoles(token, clientId);
    return roles.includes(role);
};

/**
 * Check if user has any of the specified roles
 * @param roles - Array of role names to check
 * @param tokenParsed - Keycloak parsed token (optional, uses keycloak.tokenParsed by default)
 * @param clientId - Client ID (default: sdmis-frontend)
 * @returns true if user has at least one of the roles
 */
export const hasAnyRole = (
    roles: string[],
    tokenParsed?: KeycloakTokenParsed,
    clientId: string = CLIENT_ID
): boolean => {
    const token = tokenParsed || (keycloak.tokenParsed as KeycloakTokenParsed);
    const userRoles = getClientRoles(token, clientId);
    return roles.some((role) => userRoles.includes(role));
};

/**
 * Check if user has all of the specified roles
 * @param roles - Array of role names to check
 * @param tokenParsed - Keycloak parsed token (optional, uses keycloak.tokenParsed by default)
 * @param clientId - Client ID (default: sdmis-frontend)
 * @returns true if user has all of the roles
 */
export const hasAllRoles = (
    roles: string[],
    tokenParsed?: KeycloakTokenParsed,
    clientId: string = CLIENT_ID
): boolean => {
    const token = tokenParsed || (keycloak.tokenParsed as KeycloakTokenParsed);
    const userRoles = getClientRoles(token, clientId);
    return roles.every((role) => userRoles.includes(role));
};

/**
 * Get all current user roles
 * @param tokenParsed - Keycloak parsed token (optional, uses keycloak.tokenParsed by default)
 * @param clientId - Client ID (default: sdmis-frontend)
 * @returns Array of role strings
 */
export const getCurrentUserRoles = (
    tokenParsed?: KeycloakTokenParsed,
    clientId: string = CLIENT_ID
): string[] => {
    const token = tokenParsed || (keycloak.tokenParsed as KeycloakTokenParsed);
    return getClientRoles(token, clientId);
};
