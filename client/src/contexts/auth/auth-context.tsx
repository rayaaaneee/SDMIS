import type { User } from "@/model/user";
import { createContext } from "react";

export interface AuthContextType {
    isAuthenticated: boolean;
    isLoading: boolean;
    token: string | null;
    user: User | null;
    login: () => void;
    logout: () => void;
    refreshUser: () => Promise<void>;
    // 2FA state
    requires2FA: boolean;
    is2FAVerified: boolean;
    complete2FA: () => void;
    check2FAStatus: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);