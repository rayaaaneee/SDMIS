import { useEffect } from "react";
import Router from "./router";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import NavBar from "./components/navbar";
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress, Container } from '@mui/material';
import theme from '@/theme';

const App = () => {

    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading, requires2FA, is2FAVerified } = useAuth();

    // Only check auth on initial mount, NOT on route changes
    useEffect(() => {
        if (isLoading) return;

        const isAuthRoute = location.pathname.startsWith("/auth");
        const is2FARoute = location.pathname === "/auth/verify-2fa";
        const isDebugPage = location.pathname === "/auth/debug";
        const isDevelopment = import.meta.env.DEV;

        // Debug page requires authentication even in development
        if (isDebugPage && !isAuthenticated) {
            console.log("Redirecting unauthenticated user from debug page to signin");
            navigate("/auth/signin", { replace: true });
            return;
        }

        // If authenticated but 2FA required and not verified, redirect to 2FA page
        if (isAuthenticated && requires2FA && !is2FAVerified && !is2FARoute) {
            console.log("🔐 Redirecting to 2FA verification page");
            const returnUrl = encodeURIComponent(location.pathname + location.search);
            navigate(`/auth/verify-2fa?returnUrl=${returnUrl}`, { replace: true });
            return;
        }

        // If authenticated and on auth route (except debug page in dev or 2FA page), redirect to home
        if (isAuthenticated && isAuthRoute && !is2FARoute && !(isDebugPage && isDevelopment)) {
            // Only redirect away from auth routes if 2FA is verified (or not required)
            if (!requires2FA || is2FAVerified) {
                console.log("Redirecting authenticated user away from auth page");
                navigate("/", { replace: true });
            }
        }
        // If not authenticated and NOT on auth route, redirect to signin
        else if (!isAuthenticated && !isAuthRoute) {
            console.log("Redirecting unauthenticated user to signin");
            navigate("/auth/signin", { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, isLoading, requires2FA, is2FAVerified]);

    const isAuthRoute = location.pathname.startsWith("/auth");
    const is2FARoute = location.pathname === "/auth/verify-2fa";
    const isDebugPage = location.pathname === "/auth/debug";
    const isDevelopment = import.meta.env.DEV;

    // Show menu if: authenticated AND 2FA verified AND (not on auth route OR on debug page in dev mode)
    const shouldShowMenu = isAuthenticated && 
        (!requires2FA || is2FAVerified) && 
        (!isAuthRoute || (isDebugPage && isDevelopment));

    if (isLoading) {
        return (
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '100vh',
                        bgcolor: 'background.default'
                    }}
                >
                    <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
                        <CircularProgress size={60} />
                        <Box sx={{ mt: 3, color: 'text.secondary', fontSize: '1.125rem' }}>
                            Chargement...
                        </Box>
                    </Container>
                </Box>
            </ThemeProvider>
        );
    }

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            {/* Menu si connecté ET (hors /auth/* OU sur /auth/debug en dev) */}
            {shouldShowMenu ? (
                <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
                    <NavBar />
                    <Box component="main" sx={{ flexGrow: 1, width: '100%', height: '100%' }}>
                        <Router />
                    </Box>
                </Box>
            ) : <Router />}
        </ThemeProvider>
    );
};

export default App;
