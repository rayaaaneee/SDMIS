import { type ReactNode, useEffect, useState } from "react";
import keycloak, { initKeycloak, updateToken } from "@/auth/keycloak";
import { AUTH_REDIRECT_URL, POST_LOGOUT_REDIRECT_URL, toAbsoluteUrl } from "@/lib/environment";
import { AuthContext } from "./auth-context";
import { getUserProfile } from "@/lib/userApi";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [token, setToken] = useState<string | null>(null);
    const [user, setUser] = useState<{
        username?: string;
        email?: string;
        name?: string;
    } | null>(null);

    useEffect(() => {
        let cancelled = false;
        let tokenRefreshInterval: number | undefined;

        const syncUserFromToken = () => {
            const parsed = keycloak.tokenParsed as { preferred_username?: string; email?: string; name?: string } | undefined;
            setToken(keycloak.token ?? null);

            if (!parsed) {
                setUser(null);
                return;
            }

            setUser({
                username: parsed.preferred_username,
                email: parsed.email,
                name: parsed.name,
            });
        };

        const initialize = async () => {
            try {
                const authenticated = await initKeycloak();
                if (cancelled) return;

                setIsAuthenticated(authenticated);

                console.log("🔍 Auth Debug - Authenticated:", authenticated);
                console.log("🔍 Auth Debug - Keycloak instance:", keycloak);
                console.log("🔍 Auth Debug - Token parsed:", keycloak.tokenParsed);

                if (authenticated && keycloak.tokenParsed) {
                    syncUserFromToken();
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
                    setToken(null);
                    setUser(null);
                }

                // Handlers (définis une seule fois, nettoyés dans cleanup)
                keycloak.onAuthSuccess = () => {
                    if (cancelled) return;
                    setIsAuthenticated(true);
                    syncUserFromToken();
                };

                keycloak.onAuthLogout = () => {
                    if (cancelled) return;
                    setIsAuthenticated(false);
                    setToken(null);
                    setUser(null);
                };

                keycloak.onAuthError = () => {
                    if (cancelled) return;
                    console.error("Auth error occurred");
                    setIsAuthenticated(false);
                    setToken(null);
                    setUser(null);
                };

                keycloak.onTokenExpired = async () => {
                    if (cancelled) return;
                    console.warn("Token expired, attempting refresh...");
                    try {
                        const refreshed = await updateToken(-1);
                        if (cancelled) return;

                        if (refreshed) {
                            syncUserFromToken();
                            console.debug("Token refreshed after expiry");
                        } else {
                            // pas forcément une erreur: peut être non-auth
                            console.warn("Token not refreshed (maybe not authenticated)");
                        }
                    } catch (e) {
                        console.error("Failed to refresh expired token", e);
                        setIsAuthenticated(false);
                        setToken(null);
                        setUser(null);
                    }
                };

                // Refresh “soft” (toutes les 60s)
                tokenRefreshInterval = window.setInterval(async () => {
                    if (cancelled) return;
                    if (!keycloak.authenticated) return;

                    try {
                        const refreshed = await updateToken(60);
                        if (cancelled) return;

                        if (refreshed) {
                            syncUserFromToken(); // important: met à jour token dans le context
                            console.debug("Token refreshed in background");
                        }
                    } catch (e) {
                        console.error("Background token refresh failed", e);
                    }
                }, 60_000);

                console.log("Keycloak initialized, authenticated:", authenticated);
            } catch (error) {
                console.error("Keycloak initialization failed", error);
                if (!cancelled) {
                    setIsAuthenticated(false);
                    setToken(null);
                    setUser(null);
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        initialize();

        // ✅ vrai cleanup React
        return () => {
            cancelled = true;

            if (tokenRefreshInterval) {
                clearInterval(tokenRefreshInterval);
            }

            // on détache les handlers
            keycloak.onTokenExpired = undefined;
            keycloak.onAuthError = undefined;
            keycloak.onAuthSuccess = undefined;
            keycloak.onAuthLogout = undefined;
        };
    }, []);

    const login = () => {
        keycloak.login({
            redirectUri: window.location.origin + "/",
        });
    };

    const logout = () => {
        // Use configurable post-logout redirect; guard against legacy /auth/signin that 404s on Keycloak
        const rawRedirect = POST_LOGOUT_REDIRECT_URL || AUTH_REDIRECT_URL || "/signin";
        const safeRedirect = rawRedirect.includes("/auth/signin") ? "/signin" : rawRedirect;
        if (rawRedirect.includes("/auth/signin")) {
            console.warn("[logout] Detected legacy /auth/signin redirect, falling back to /signin to avoid 404.");
        }
        keycloak.logout({
            redirectUri: toAbsoluteUrl(safeRedirect),
        });
    };

    const refreshUser = async () => {
        if (!isAuthenticated) return;

        try {
            const profileData = await getUserProfile();
            setUser({
                username: profileData.username,
                email: profileData.email ?? undefined,
                name: (profileData.name ?? `${profileData.firstName ?? ''} ${profileData.lastName ?? ''}`.trim()) || undefined,
            });
        } catch (error) {
            console.error("Failed to refresh user data:", error);
        }
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, token, user, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};
