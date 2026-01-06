import { type ReactNode, useEffect, useState } from "react";
import keycloak, { initKeycloak, updateToken } from "@/auth/keycloak";
import { AuthContext } from "./auth-context";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<{
        username?: string;
        email?: string;
        name?: string;
    } | null>(null);

    useEffect(() => {
        const initialize = async () => {
            try {
                const authenticated = await initKeycloak();
                setIsAuthenticated(authenticated);

                console.log("🔍 Auth Debug - Authenticated:", authenticated);
                console.log("🔍 Auth Debug - Keycloak instance:", keycloak);
                console.log("🔍 Auth Debug - Token parsed:", keycloak.tokenParsed);

                if (authenticated && keycloak.tokenParsed) {
                    const userData = {
                        username: keycloak.tokenParsed.preferred_username,
                        email: keycloak.tokenParsed.email,
                        name: keycloak.tokenParsed.name,
                    };
                    console.log("🔍 Auth Debug - Setting user data:", userData);
                    setUser(userData);
                } else {
                    console.warn("⚠️ Auth Debug - Not authenticated or token not parsed");
                    console.log("⚠️ Auth Debug - Authenticated:", authenticated);
                    console.log("⚠️ Auth Debug - Token parsed exists:", !!keycloak.tokenParsed);
                }

                // Set up token refresh interval (every 60 seconds, less aggressive)
                const tokenRefreshInterval = setInterval(async () => {
                    if (!keycloak.authenticated) return; // Don't try to refresh if not authenticated
                    
                    try {
                        const refreshed = await updateToken(60); // Refresh if expires in 60s
                        if (refreshed && keycloak.tokenParsed) {
                            console.log("Token refreshed in background");
                            // Update user info but DON'T trigger auth state change
                            setUser({
                                username: keycloak.tokenParsed.preferred_username,
                                email: keycloak.tokenParsed.email,
                                name: keycloak.tokenParsed.name,
                            });
                        }
                    } catch (error) {
                        console.error("Background token refresh failed", error);
                        // Don't immediately logout, let onTokenExpired handle it
                    }
                }, 60000); // Check every 60 seconds instead of 30

                // Listen to token expiry - try to refresh, don't immediately logout
                keycloak.onTokenExpired = async () => {
                    console.log("Token expired, attempting refresh...");
                    try {
                        await updateToken(-1); // Force refresh
                        console.log("Token refreshed successfully");
                    } catch {
                        console.error("Failed to refresh expired token");
                        setIsAuthenticated(false);
                        setUser(null);
                    }
                };

                // Listen to auth errors
                keycloak.onAuthError = () => {
                    console.error("Auth error occurred");
                    setIsAuthenticated(false);
                    setUser(null);
                };

                console.log("Keycloak initialized, authenticated:", authenticated);

                return () => {
                    clearInterval(tokenRefreshInterval);
                    keycloak.onTokenExpired = undefined;
                    keycloak.onAuthError = undefined;
                };
            } catch (error) {
                console.error("Keycloak initialization failed", error);
                setIsAuthenticated(false);
            } finally {
                setIsLoading(false);
            }
        };

        initialize();
    }, []);

    const login = () => {
        keycloak.login({
            redirectUri: window.location.origin + "/",
        });
    };

    const logout = () => {
        keycloak.logout({
            redirectUri: window.location.origin + "/auth/signin",
        });
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
