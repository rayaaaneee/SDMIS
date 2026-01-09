import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "@/assets/css/styles.css";
import "@/assets/css/maps.css";

import App from "./app";

import { AuthProvider } from "./contexts/auth/auth-provider";
import { NotificationsProvider } from "./contexts/notifications/notifications-context";
import { ModalProvider } from "./contexts/modal/modal-provider";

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
