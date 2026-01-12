import { type FC, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import keycloak from "./keycloak";
import { Box, CircularProgress, Typography } from "@mui/material";

interface Require2FAProps {
    children: ReactNode;
}

/**
 * Require2FA Component
 * 
 * Wraps the entire application to enforce 2FA verification.
 * If the user is authenticated via Keycloak but has 2FA enabled and hasn't verified yet,
 * they will be redirected to the 2FA verification page.
 * 
 * This component should wrap the Router in the app structure.
 */
export const Require2FA: FC<Require2FAProps> = ({ children }) => {
    const location = useLocation();
    const { requires2FA, is2FAVerified, isLoading, isAuthenticated } = useAuth();

    // Allow access to these routes without 2FA verification
    const exemptRoutes = [
        "/auth/verify-2fa",
        "/forbidden",
    ];

    const isExemptRoute = exemptRoutes.some(route => location.pathname.startsWith(route));

    // If on an exempt route, allow access
    if (isExemptRoute) {
        return <>{children}</>;
    }

    // Show loading while checking auth status
    if (isLoading) {
        return (
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                }}
            >
                <CircularProgress />
                <Typography variant="body2" color="text.secondary">
                    Checking authentication...
                </Typography>
            </Box>
        );
    }

    // If not authenticated via Keycloak, let the normal flow handle it
    if (!keycloak.authenticated || !isAuthenticated) {
        return <>{children}</>;
    }

    // If authenticated and 2FA is required but not verified, redirect to 2FA page
    if (requires2FA && !is2FAVerified) {
        const returnUrl = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/auth/verify-2fa?returnUrl=${returnUrl}`} replace />;
    }

    // All checks passed, render children
    return <>{children}</>;
};

export default Require2FA;
