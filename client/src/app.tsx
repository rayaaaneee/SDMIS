import { useEffect } from "react";
import Router from "./router";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import NavBar from "./components/navbar";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { Box, CircularProgress, Container } from "@mui/material";
import theme from "@/theme";

const PUBLIC_ROUTES = ["/signin"];
const CALLBACK_PREFIXES: string[] = []; // ajoute "/callback" si vous avez un retour OIDC côté SPA

function isPublicPath(pathname: string): boolean {
    if (PUBLIC_ROUTES.includes(pathname)) return true;
    return CALLBACK_PREFIXES.some((p) => pathname.startsWith(p));
}

const App = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        if (isLoading) return;

        const { pathname } = location;
        const onPublicRoute = isPublicPath(pathname);

        if (!isAuthenticated && !onPublicRoute && pathname !== "/signin") {
            navigate("/signin", { replace: true });
            return;
        }

        if (isAuthenticated && pathname === "/signin") {
            navigate("/", { replace: true });
        }
    }, [isAuthenticated, isLoading, location, navigate]);

    const shouldShowMenu = isAuthenticated;

    if (isLoading) {
        return (
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        minHeight: "100vh",
                        bgcolor: "background.default",
                    }}
                >
                    <Container maxWidth="sm" sx={{ textAlign: "center" }}>
                        <CircularProgress size={60} />
                        <Box sx={{ mt: 3, color: "text.secondary", fontSize: "1.125rem" }}>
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
            {shouldShowMenu ? (
                <Box sx={{ display: "flex", minHeight: "100vh", width: "100%" }}>
                    <NavBar />
                    <Box component="main" sx={{ flexGrow: 1, width: "100%", height: "100%" }}>
                        <Router />
                    </Box>
                </Box>
            ) : (
                <Router />
            )}
        </ThemeProvider>
    );
};

export default App;
