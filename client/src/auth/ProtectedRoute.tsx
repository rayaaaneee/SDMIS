import { type FC, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { hasAnyRole, type KeycloakTokenParsed } from "./roles";
import keycloak from "./keycloak";
import { getClientId, AUTH_REDIRECT_URL } from "@/lib/environment";
import { useAuth } from "@/hooks/use-auth";

interface ProtectedRouteProps {
    children: ReactNode;
    requiredRoles: string[];
    tokenParsed?: KeycloakTokenParsed;
    clientId?: string;
    redirectTo?: string;
    skip2FA?: boolean; // Allow some routes to skip 2FA check (e.g., the verify-2fa page itself)
}

/**
 * Protected Route Component
 * Redirects to /forbidden if user doesn't have required roles
 * Redirects to /auth/verify-2fa if user has 2FA enabled but hasn't verified
*/

export const ProtectedRoute: FC<ProtectedRouteProps> = ({
    children,
    requiredRoles,
    tokenParsed,
    clientId = getClientId(),
    redirectTo = "/forbidden",
    skip2FA = false,
}) => {
    const location = useLocation();
    const { requires2FA, is2FAVerified, isLoading } = useAuth();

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

    // Check 2FA status (only if not loading and 2FA is required and not skipped)
    if (!isLoading && !skip2FA && requires2FA && !is2FAVerified) {
        // Redirect to 2FA verification page with return URL
        const returnUrl = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/auth/verify-2fa?returnUrl=${returnUrl}`} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
