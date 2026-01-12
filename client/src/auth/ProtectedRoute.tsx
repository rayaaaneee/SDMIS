import { type FC, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { hasAnyRole, type KeycloakTokenParsed } from "./roles";
import keycloak from "./keycloak";
import { getClientId, AUTH_REDIRECT_URL } from "@/lib/environment";

interface ProtectedRouteProps {
    children: ReactNode;
    requiredRoles: string[];
    tokenParsed?: KeycloakTokenParsed;
    clientId?: string;
    redirectTo?: string;
}

/**
 * Protected Route Component
 * Redirects to /forbidden if user doesn't have required roles
 * 
*/

export const ProtectedRoute: FC<ProtectedRouteProps> = ({
    children,
    requiredRoles,
    tokenParsed,
    clientId = getClientId(),
    redirectTo = "/forbidden",
}) => {
    // Use provided token or get from keycloak instance
    const token = tokenParsed || (keycloak.tokenParsed as KeycloakTokenParsed);

    // Check if user is authenticated
    if (!keycloak.authenticated) {
        return <Navigate to={AUTH_REDIRECT_URL} replace />;
    }

    // Check if user has required roles
    const hasRequiredRole = hasAnyRole(requiredRoles, token, clientId);

    if (!hasRequiredRole) {
        return <Navigate to={redirectTo} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
