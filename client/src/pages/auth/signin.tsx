import { useAuth } from "@/hooks/use-auth";
import keycloak from "@/auth/keycloak";

const SignIn = () => {
    const { isAuthenticated, user, login, logout } = useAuth();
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

                {isAuthenticated && user && (
                    <>
                        <div style={{ marginBottom: "24px" }}>
                            <p style={{ marginBottom: "8px", color: "#a5b4fc", fontSize: "0.9rem" }}>
                                Connecté en tant que
                            </p>
                            <div style={{ 
                                background: "#1e293b", 
                                padding: "16px", 
                                borderRadius: "8px",
                                marginBottom: "16px"
                            }}>
                                <p style={{ marginBottom: "4px", color: "#e2e8f0" }}>
                                    <strong>Nom d'utilisateur:</strong> {user.username || "N/A"}
                                </p>
                                <p style={{ marginBottom: "4px", color: "#e2e8f0" }}>
                                    <strong>Email:</strong> {user.email || "N/A"}
                                </p>
                                <p style={{ color: "#e2e8f0" }}>
                                    <strong>Nom:</strong> {user.name || "N/A"}
                                </p>
                            </div>
                            <p style={{ fontSize: "0.85rem", color: "#64748b", fontStyle: "italic" }}>
                                💡 Ces données sont stockées dans la variable <code style={{ 
                                    background: "#1e293b", 
                                    padding: "2px 6px", 
                                    borderRadius: "4px",
                                    color: "#60a5fa"
                                }}>user</code> via useAuth()
                            </p>
                        </div>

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