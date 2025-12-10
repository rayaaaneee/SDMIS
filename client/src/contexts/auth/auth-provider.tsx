import { ReactNode, useEffect, useState } from "react";
import keycloak, { initKeycloak } from "@/auth/keycloak";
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
                
                console.log("Keycloak initialized, authenticated:", authenticated);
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
