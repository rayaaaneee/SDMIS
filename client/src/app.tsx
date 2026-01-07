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
    const { isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        document.title = "SDMIS Client Portal";
    }, []);

    // Only check auth on initial mount, NOT on route changes
    useEffect(() => {
        if (isLoading) return;

        const isAuthRoute = location.pathname.startsWith("/auth");
        
        // If authenticated and on auth route, redirect to home
        if (isAuthenticated && isAuthRoute) {
            console.log("Redirecting authenticated user away from auth page");
            navigate("/", { replace: true });
        }
        // If not authenticated and NOT on auth route, redirect to signin
        else if (!isAuthenticated && !isAuthRoute) {
            console.log("Redirecting unauthenticated user to signin");
            navigate("/auth/signin", { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, isLoading]);

    const isAuthRoute = location.pathname.startsWith("/auth");
    const isDevelopment = import.meta.env.MODE === 'development' || import.meta.env.DEV;
    const isDebugPage = location.pathname === '/auth/debug';
    // Show menu on debug page in development mode
    const shouldShowMenu = !isAuthRoute || (isDebugPage && isDevelopment);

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
                            Loading...
                        </Box>
                    </Container>
                </Box>
            </ThemeProvider>
        );
    }

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            {/* Menu uniquement si connecté ET (hors /auth/* OU page debug en dev) */}
            {(shouldShowMenu && isAuthenticated) ? (
                <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
                    <NavBar/>
                    <Box component="main" sx={{ flexGrow: 1, width: '100%', height: '100%' }}>
                        <Router />
                    </Box>
                </Box>
            ) : <Router /> }
        </ThemeProvider>
    );
};

export default App;
