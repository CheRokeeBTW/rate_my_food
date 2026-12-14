import { create } from "zustand";

interface AuthUser {
    id: string;
    username: string;
    avatarUrl: string | null;
};

interface AuthState {
    accessToken: string | null;
    user: AuthUser | null;
    isInitialized: boolean;

    setAccessToken: (token: string | null) => void;
    setUser: (user: AuthUser | null) => void;
    setInitialized: (value: boolean) => void;
};


export const useTokenStore = create<AuthState>((set) => ({
    accessToken: null,
    user: null,
    isInitialized: false,

    setAccessToken: (accessToken) => set({ accessToken }),
    setUser: (user) => set({ user }),
    setInitialized: (isInitialized) => set({ isInitialized })
}))