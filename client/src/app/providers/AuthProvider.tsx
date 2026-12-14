"use client";

import { useEffect } from "react";
import { refreshAccessToken } from "../services/token.service";
import { getUser } from "../services/auth.service";
import { useTokenStore } from "@/stores/auth.stores";

export default function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const setUser = useTokenStore(state => state.setUser);
    const setInitialized = useTokenStore(state => state.setInitialized);

    useEffect(() => {
        async function initializeAuth() {
            try {
                const accessToken = await refreshAccessToken();

                if (!accessToken) {
                    setUser(null);
                    return;
                }

                const user = await getUser(accessToken);
                setUser(user);

            } catch (error) {
                console.error("Failed to restore authentication:", error);

                useTokenStore.getState().setAccessToken(null);
                setUser(null);

            } finally {
                setInitialized(true);
            }
        }

        initializeAuth();
    }, [setUser, setInitialized]);

    return children;
}