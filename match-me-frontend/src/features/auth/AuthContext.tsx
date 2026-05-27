import {createContext} from "react";
import type {GetMeResponseType} from "../../api/auth.ts";


export type AuthContextType = {
    accessToken: string | null;
    isAuthenticated: boolean;
    isAuthLoading: boolean;
    userSummary: GetMeResponseType | null,
    login: (accessToken: string, refreshToken: string | null, remember: boolean) => void;
    logout: () => void;
    updateUserSummary: (updates: Partial<GetMeResponseType>) => void;
};

// The context shares auth state and auth actions across the component tree.
export const AuthContext = createContext<AuthContextType | null>(null);
