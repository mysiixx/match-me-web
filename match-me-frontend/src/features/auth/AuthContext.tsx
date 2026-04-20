import {createContext} from "react";
import type {GetMeResponseType} from "../../api/auth.ts";


export type AuthContextType = {
    isAuthenticated: boolean;
    isAuthLoading: boolean;
    userSummary: GetMeResponseType | null,
    login: (token: string) => void;
    logout: () => void;
};

// The context shares auth state and auth actions across the component tree.
export const AuthContext = createContext<AuthContextType | null>(null);
