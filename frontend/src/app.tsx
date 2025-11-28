import { useEffect, useState } from "react";

import "./assets/css/styles.css";
import Menu from "./components/menu";
import keycloak, { initKeycloak } from "@/auth/keycloak";
import AppRoutes from "./routes";
import { useLocation, useNavigate } from "react-router-dom";

const App = () => {
    const [authReady, setAuthReady] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        initKeycloak()
            .then(() => {
                console.log("Keycloak ready, authenticated:", keycloak.authenticated);
                setAuthReady(true);
            })
            .catch((err) => {
                console.error("Erreur init Keycloak :", err);
                setAuthReady(true);
            });
    }, []);

    useEffect(() => {
        if (!authReady) return;

        const isAuthRoute = location.pathname.startsWith("/auth");

        if (!keycloak.authenticated && !isAuthRoute) {
            navigate("/auth/signin", { replace: true });
        }
    }, [authReady, location.pathname, navigate]);

    if (!authReady) {
        return <div>Chargement de l'auth…</div>;
    }

    const isAuthRoute = location.pathname.startsWith("/auth");
    const isLoggedIn = !!keycloak.authenticated;

    console.log("APP_RENDER", {
        path: location.pathname,
        isAuthRoute,
        isLoggedIn,
    });

    return (
        <>
            {/* Menu uniquement si connecté ET hors /auth/* */}
            {!isAuthRoute && isLoggedIn && <Menu />}

            <AppRoutes />
        </>
    );
};

export default App;
