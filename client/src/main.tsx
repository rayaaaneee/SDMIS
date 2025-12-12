import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./app";
import { Provider } from "./components/ui/provider";
import { AuthProvider } from "./contexts/auth/auth-provider";
import { ModalProvider } from "./contexts/modal/modal-provider";

createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
        <BrowserRouter>
            <Provider>
                <ModalProvider>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </ModalProvider>
            </Provider>
        </BrowserRouter>
    </StrictMode>
);
