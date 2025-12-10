import { createContext } from "react";

export interface AuthContextType {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: {
        username?: string;
        email?: string;
        name?: string;
    } | null;
    login: () => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
