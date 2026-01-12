import { type ReactNode, useEffect, useState, useCallback } from "react";
import keycloak, { initKeycloak, updateToken } from "@/auth/keycloak";
import { AUTH_REDIRECT_URL, POST_LOGOUT_REDIRECT_URL, toAbsoluteUrl } from "@/lib/environment";
import { AuthContext } from "./auth-context";
import { getUserProfile } from "@/lib/userApi";
import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";

// Session storage key for 2FA verification
const TWO_FA_VERIFIED_KEY = "sdmis_2fa_verified";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [token, setToken] = useState<string | null>(null);
    const [user, setUser] = useState<{
        username?: string;
        email?: string;
        name?: string;
    } | null>(null);

    // 2FA state
    const [requires2FA, setRequires2FA] = useState(false);
    const [is2FAVerified, setIs2FAVerified] = useState(false);

    // Check if 2FA is enabled for the user
    const check2FAStatus = useCallback(async () => {
        console.log("🔐 Starting 2FA status check...");
        try {
            const response = await fetchWithAuth(getApiUrl("/api/user/2fa/status"));
            console.log("🔐 2FA status response:", response.status);
            if (!response.ok) {
                throw new Error("Failed to check 2FA status");
            }
            const data = await response.json();
            const enabled = data.enabled === true;
            console.log("🔐 2FA Status check result:", { enabled, data });
            setRequires2FA(enabled);

            // Check if already verified in this session
            if (enabled) {
                const verified = sessionStorage.getItem(TWO_FA_VERIFIED_KEY) === "true";
                console.log("🔐 2FA session verification status:", verified);
                setIs2FAVerified(verified);
            } else {
                setIs2FAVerified(true); // No 2FA required = auto-verified
            }
        } catch (error) {
            console.error("Failed to check 2FA status:", error);
            setRequires2FA(false);
            setIs2FAVerified(true);
        }
    }, []);

    // Mark 2FA as complete
    const complete2FA = useCallback(() => {
        sessionStorage.setItem(TWO_FA_VERIFIED_KEY, "true");
        setIs2FAVerified(true);
        console.log("✅ 2FA verification complete");
    }, []);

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

                    // Check 2FA status after successful authentication
                    await check2FAStatus();
                } else {
                    console.warn("⚠️ Auth Debug - Not authenticated or token not parsed");
                    console.log("⚠️ Auth Debug - Authenticated:", authenticated);
                    console.log("⚠️ Auth Debug - Token parsed exists:", !!keycloak.tokenParsed);
                    setToken(null);
                    setUser(null);
                    // Clear 2FA state on logout
                    sessionStorage.removeItem(TWO_FA_VERIFIED_KEY);
                    setRequires2FA(false);
                    setIs2FAVerified(false);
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
    }, [check2FAStatus]);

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
        // Clear 2FA verification on logout
        sessionStorage.removeItem(TWO_FA_VERIFIED_KEY);
        setRequires2FA(false);
        setIs2FAVerified(false);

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
        <AuthContext.Provider value={{
            isAuthenticated,
            isLoading,
            token,
            user,
            login,
            logout,
            refreshUser,
            requires2FA,
            is2FAVerified,
            complete2FA
        }}>
            {children}
        </AuthContext.Provider>
    );
};
