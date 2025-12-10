import { useEffect } from "react";

import "@/assets/css/styles.css";

import Menu from "./components/menu";
import Router from "./router";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";

const App = () => {

    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        if (isLoading) return;

        const isAuthRoute = location.pathname.startsWith("/auth");

        if (!isAuthenticated && !isAuthRoute) {
            navigate("/auth/signin", { replace: true });
        }
    }, [isAuthenticated, isLoading, location.pathname, navigate]);

    const isAuthRoute = location.pathname.startsWith("/auth");

    if (isLoading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
                Loading...
            </div>
        );
    }

    return (
        <>
            {/* Menu uniquement si connecté ET hors /auth/* */}
            {!isAuthRoute && isAuthenticated && <Menu />}

            <Router />
        </>
    );
};

export default App;
