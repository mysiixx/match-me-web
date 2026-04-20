import {createContext} from "react";


export type AuthContextType = {
    isAuthenticated: boolean;
    isAuthLoading: boolean;
    login: (token: string) => void;
    logout: () => void;
};

// The context shares auth state and auth actions across the component tree.
export const AuthContext = createContext<AuthContextType | null>(null);
