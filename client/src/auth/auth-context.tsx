import { createContext, useEffect, useState, type ReactNode } from "react";
import keycloak, { initKeycloak } from "./keycloak";
import type { User } from "@/model/user";

interface AuthContextType {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: User | null;
    login: () => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<AuthContextType["user"]>(null);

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
    });

    const login = async () => {
        await keycloak.login({
            redirectUri: window.location.origin + "/",
        });
    };

    const logout = async () => {
        await keycloak.logout({
            redirectUri: window.location.origin + "/auth/signin",
        });
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
