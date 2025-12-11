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

                if (authenticated && keycloak.tokenParsed) {
                    setUser({
                        username: keycloak.tokenParsed.preferred_username,
                        email: keycloak.tokenParsed.email,
                        name: keycloak.tokenParsed.name,
                    });
                }

                // Set up token refresh interval (every 30 seconds)
                const tokenRefreshInterval = setInterval(async () => {
                    try {
                        const refreshed = await updateToken(30);
                        if (refreshed && keycloak.tokenParsed) {
                            setUser({
                                username: keycloak.tokenParsed.preferred_username,
                                email: keycloak.tokenParsed.email,
                                name: keycloak.tokenParsed.name,
                            });
                        }
                    } catch (error) {
                        console.error("Token refresh error", error);
                    }
                }, 30000);

                // Listen to token expiry
                keycloak.onTokenExpired = () => {
                    console.log("Token expired");
                    setIsAuthenticated(false);
                    setUser(null);
                };

                // Listen to auth success after Keycloak redirect
                keycloak.onAuthSuccess = () => {
                    setIsAuthenticated(true);
                    if (keycloak.tokenParsed) {
                        setUser({
                            username: keycloak.tokenParsed.preferred_username,
                            email: keycloak.tokenParsed.email,
                            name: keycloak.tokenParsed.name,
                        });
                    }
                    console.log("Auth successful");
                };

                // Listen to auth errors
                keycloak.onAuthError = () => {
                    console.log("Auth error");
                    setIsAuthenticated(false);
                    setUser(null);
                };

                console.log("Keycloak initialized, authenticated:", authenticated);

                return () => clearInterval(tokenRefreshInterval);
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
