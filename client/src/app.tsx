import { useEffect } from "react";

import "@/assets/css/styles.css";

import Router from "./router";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import NavBar from "./components/navbar";
import { Spinner } from "@chakra-ui/react";

const App = () => {

    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading } = useAuth();

    // Only check auth on initial mount, NOT on route changes
    useEffect(() => {
        if (isLoading) return;

        const isAuthRoute = location.pathname.startsWith("/auth");
        
        // If authenticated and on auth route, redirect to home
        if (isAuthenticated && isAuthRoute) {
            console.log("Redirecting authenticated user away from auth page");
            navigate("/", { replace: true });
        }
        // If not authenticated and NOT on auth route, redirect to signin
        else if (!isAuthenticated && !isAuthRoute) {
            console.log("Redirecting unauthenticated user to signin");
            navigate("/auth/signin", { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, isLoading]);

    const isAuthRoute = location.pathname.startsWith("/auth");

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spinner size="xl" />
            </div>
        );
    }

    return (
        <>
            {/* Menu uniquement si connecté ET hors /auth/* */}
            {(!isAuthRoute && isAuthenticated) ? (
                <div className="w-full min-h-screen flex flex-row">
                    <NavBar/>
                    <div className="flex-1 w-full h-full">
                        <Router />
                    </div>
                </div>
            ) : <Router /> }
        </>
    );
};

export default App;
