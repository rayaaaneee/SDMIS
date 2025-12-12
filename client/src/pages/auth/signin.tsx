import { useAuth } from "@/hooks/use-auth";
import keycloak from "@/auth/keycloak";

const SignIn = () => {
    const { isAuthenticated, login, logout } = useAuth();
    //const navigate = useNavigate();

    // Don't redirect here - let App.tsx handle it to avoid double redirects
    // useEffect(() => {
    //     if (isAuthenticated) {
    //         navigate("/", { replace: true });
    //     }
    // }, [isAuthenticated, navigate]);

    const handleLogin = () => {
        login();
    };

    const handleLogout = () => {
        logout();
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#0f172a",
                color: "white",
            }}
        >
            <div
                style={{
                    padding: "32px",
                    borderRadius: "16px",
                    background: "#020617",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
                    maxWidth: "480px",
                    width: "100%",
                }}
            >
                <h1 style={{ fontSize: "1.8rem", marginBottom: "8px" }}>
                    Connexion
                </h1>

                {!isAuthenticated && (
                    <>
                        <p style={{ marginBottom: "24px", color: "#cbd5f5" }}>
                            Connecte-toi via Keycloak pour accéder à l’application.
                        </p>

                        <button
                            onClick={handleLogin}
                            style={{
                                width: "100%",
                                padding: "10px 16px",
                                borderRadius: "10px",
                                border: "none",
                                background: "#2563eb",
                                color: "white",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            Se connecter
                        </button>
                    </>
                )}

                {isAuthenticated && (
                    <>
                        <p style={{ marginBottom: "16px", color: "#a5b4fc" }}>
                            Connecté en tant que{" "}
                            <strong>{keycloak.tokenParsed?.preferred_username}</strong>
                        </p>

                        <button
                            onClick={handleLogout}
                            style={{
                                width: "100%",
                                padding: "10px 16px",
                                borderRadius: "10px",
                                border: "1px solid #f97316",
                                background: "transparent",
                                color: "#f97316",
                                fontWeight: 500,
                                cursor: "pointer",
                            }}
                        >
                            Se déconnecter
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default SignIn;