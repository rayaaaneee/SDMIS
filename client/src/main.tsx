import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "@/assets/css/styles.css";
import "@/assets/css/maps.css";

import App from "./app";

import { AuthProvider } from "./contexts/auth/auth-provider";
import { NotificationsProvider } from "./contexts/notifications";
import { ModalProvider } from "./contexts/modal/modal-provider";
import { AUTH_REDIRECT_URL } from "./lib/environment";

// Guard against legacy /auth/signin reached via direct navigation (gets proxied to Keycloak otherwise)
if (typeof window !== "undefined" && window.location.pathname === "/auth/signin") {
    console.warn("[startup] Redirecting legacy /auth/signin to /signin to avoid 404.");
    const fallback = AUTH_REDIRECT_URL || "/signin";
    window.location.replace(fallback.includes("/auth/signin") ? "/signin" : fallback);
}

createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
        <BrowserRouter>
            <ModalProvider>
                <AuthProvider>
                    <NotificationsProvider>
                        <App />
                    </NotificationsProvider>
                </AuthProvider>
            </ModalProvider>
        </BrowserRouter>
    </StrictMode>
);
