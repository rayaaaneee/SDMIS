import { useAuth } from "@/hooks/use-auth";
import keycloak from "@/auth/keycloak";

/**
 * Debug page to troubleshoot user data and authentication issues
 */
const AuthDebug = () => {
    const { user, isAuthenticated, isLoading } = useAuth();

    const refreshData = () => {
        //window.location.reload();
    };

    return (
        <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto", fontFamily: "monospace" }}>
            <h1 style={{ marginBottom: "20px" }}>🔍 Authentication Debug Page</h1>
            
            <button 
                onClick={refreshData}
                style={{
                    padding: "10px 20px",
                    marginBottom: "20px",
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer"
                }}
            >
                🔄 Refresh Page
            </button>

            <div style={{ display: "grid", gap: "20px" }}>
                {/* Auth Context Status */}
                <section style={{ background: "#f3f4f6", padding: "20px", borderRadius: "8px" }}>
                    <h2 style={{ marginBottom: "10px" }}>📊 Auth Context Status</h2>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <tbody>
                            <tr style={{ borderBottom: "1px solid #ddd" }}>
                                <td style={{ padding: "8px", fontWeight: "bold" }}>isLoading</td>
                                <td style={{ padding: "8px" }}>
                                    <span style={{ 
                                        background: isLoading ? "#fbbf24" : "#10b981",
                                        color: "white",
                                        padding: "2px 8px",
                                        borderRadius: "4px"
                                    }}>
                                        {isLoading ? "⏳ Loading" : "✅ Loaded"}
                                    </span>
                                </td>
                            </tr>
                            <tr style={{ borderBottom: "1px solid #ddd" }}>
                                <td style={{ padding: "8px", fontWeight: "bold" }}>isAuthenticated</td>
                                <td style={{ padding: "8px" }}>
                                    <span style={{ 
                                        background: isAuthenticated ? "#10b981" : "#ef4444",
                                        color: "white",
                                        padding: "2px 8px",
                                        borderRadius: "4px"
                                    }}>
                                        {isAuthenticated ? "✅ Yes" : "❌ No"}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td style={{ padding: "8px", fontWeight: "bold" }}>user object</td>
                                <td style={{ padding: "8px" }}>
                                    <span style={{ 
                                        background: user ? "#10b981" : "#ef4444",
                                        color: "white",
                                        padding: "2px 8px",
                                        borderRadius: "4px"
                                    }}>
                                        {user ? "✅ Exists" : "❌ Null"}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </section>

                {/* User Data from Context */}
                <section style={{ background: "#f3f4f6", padding: "20px", borderRadius: "8px" }}>
                    <h2 style={{ marginBottom: "10px" }}>👤 User Data from Context (useAuth)</h2>
                    {user ? (
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <tbody>
                                <tr style={{ borderBottom: "1px solid #ddd" }}>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>username</td>
                                    <td style={{ padding: "8px", color: user.username ? "#000" : "#ef4444" }}>
                                        {user.username || "❌ undefined/null"}
                                    </td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #ddd" }}>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>email</td>
                                    <td style={{ padding: "8px", color: user.email ? "#000" : "#ef4444" }}>
                                        {user.email || "❌ undefined/null"}
                                    </td>
                                </tr>
                                <tr>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>name</td>
                                    <td style={{ padding: "8px", color: user.name ? "#000" : "#ef4444" }}>
                                        {user.name || "❌ undefined/null"}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    ) : (
                        <div style={{ padding: "10px", background: "#fee2e2", borderRadius: "4px", color: "#dc2626" }}>
                            ❌ User object is null or undefined
                        </div>
                    )}
                </section>

                {/* Keycloak Instance */}
                <section style={{ background: "#f3f4f6", padding: "20px", borderRadius: "8px" }}>
                    <h2 style={{ marginBottom: "10px" }}>🔑 Keycloak Instance</h2>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <tbody>
                            <tr style={{ borderBottom: "1px solid #ddd" }}>
                                <td style={{ padding: "8px", fontWeight: "bold" }}>authenticated</td>
                                <td style={{ padding: "8px" }}>
                                    <span style={{ 
                                        background: keycloak.authenticated ? "#10b981" : "#ef4444",
                                        color: "white",
                                        padding: "2px 8px",
                                        borderRadius: "4px"
                                    }}>
                                        {keycloak.authenticated ? "✅ Yes" : "❌ No"}
                                    </span>
                                </td>
                            </tr>
                            <tr style={{ borderBottom: "1px solid #ddd" }}>
                                <td style={{ padding: "8px", fontWeight: "bold" }}>token exists</td>
                                <td style={{ padding: "8px" }}>
                                    <span style={{ 
                                        background: keycloak.token ? "#10b981" : "#ef4444",
                                        color: "white",
                                        padding: "2px 8px",
                                        borderRadius: "4px"
                                    }}>
                                        {keycloak.token ? "✅ Yes" : "❌ No"}
                                    </span>
                                </td>
                            </tr>
                            <tr>
                                <td style={{ padding: "8px", fontWeight: "bold" }}>tokenParsed exists</td>
                                <td style={{ padding: "8px" }}>
                                    <span style={{ 
                                        background: keycloak.tokenParsed ? "#10b981" : "#ef4444",
                                        color: "white",
                                        padding: "2px 8px",
                                        borderRadius: "4px"
                                    }}>
                                        {keycloak.tokenParsed ? "✅ Yes" : "❌ No"}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </section>

                {/* Token Parsed Data */}
                <section style={{ background: "#f3f4f6", padding: "20px", borderRadius: "8px" }}>
                    <h2 style={{ marginBottom: "10px" }}>🎫 Token Parsed Data (Direct from Keycloak)</h2>
                    {keycloak.tokenParsed ? (
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <tbody>
                                <tr style={{ borderBottom: "1px solid #ddd" }}>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>preferred_username</td>
                                    <td style={{ padding: "8px", color: keycloak.tokenParsed.preferred_username ? "#000" : "#ef4444" }}>
                                        {keycloak.tokenParsed.preferred_username || "❌ undefined"}
                                    </td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #ddd" }}>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>email</td>
                                    <td style={{ padding: "8px", color: keycloak.tokenParsed.email ? "#000" : "#ef4444" }}>
                                        {keycloak.tokenParsed.email || "❌ undefined"}
                                    </td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #ddd" }}>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>name</td>
                                    <td style={{ padding: "8px", color: keycloak.tokenParsed.name ? "#000" : "#ef4444" }}>
                                        {keycloak.tokenParsed.name || "❌ undefined"}
                                    </td>
                                </tr>
                                <tr style={{ borderBottom: "1px solid #ddd" }}>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>given_name</td>
                                    <td style={{ padding: "8px" }}>
                                        {keycloak.tokenParsed.given_name || "N/A"}
                                    </td>
                                </tr>
                                <tr>
                                    <td style={{ padding: "8px", fontWeight: "bold" }}>family_name</td>
                                    <td style={{ padding: "8px" }}>
                                        {keycloak.tokenParsed.family_name || "N/A"}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    ) : (
                        <div style={{ padding: "10px", background: "#fee2e2", borderRadius: "4px", color: "#dc2626" }}>
                            ❌ tokenParsed is null or undefined
                        </div>
                    )}
                </section>

                {/* Raw Token Parsed JSON */}
                <section style={{ background: "#f3f4f6", padding: "20px", borderRadius: "8px" }}>
                    <h2 style={{ marginBottom: "10px" }}>📋 Raw Token Parsed (JSON)</h2>
                    <pre style={{ 
                        background: "#1f2937", 
                        color: "#f3f4f6", 
                        padding: "15px", 
                        borderRadius: "6px",
                        overflow: "auto",
                        maxHeight: "400px"
                    }}>
                        {JSON.stringify(keycloak.tokenParsed, null, 2)}
                    </pre>
                </section>

                {/* Recommendations */}
                <section style={{ background: "#fef3c7", padding: "20px", borderRadius: "8px", border: "2px solid #f59e0b" }}>
                    <h2 style={{ marginBottom: "10px" }}>💡 Troubleshooting Recommendations</h2>
                    <ul style={{ lineHeight: "1.8" }}>
                        {!isAuthenticated && (
                            <li>❌ <strong>Not authenticated</strong> - Please log in first</li>
                        )}
                        {isAuthenticated && !keycloak.tokenParsed && (
                            <li>⚠️ <strong>Token not parsed</strong> - Check Keycloak initialization</li>
                        )}
                        {isAuthenticated && keycloak.tokenParsed && !keycloak.tokenParsed.preferred_username && (
                            <li>⚠️ <strong>Username missing in token</strong> - Check Keycloak user mapper settings</li>
                        )}
                        {isAuthenticated && keycloak.tokenParsed && !keycloak.tokenParsed.email && (
                            <li>⚠️ <strong>Email missing in token</strong> - Check Keycloak user profile and mappers</li>
                        )}
                        {isAuthenticated && user && !user.username && !user.email && !user.name && (
                            <li>❌ <strong>All user fields are null</strong> - Token claims are missing, check Keycloak client mappers</li>
                        )}
                        {isAuthenticated && !user && (
                            <li>❌ <strong>User context is null</strong> - AuthProvider may not be setting user state correctly</li>
                        )}
                        {!isLoading && isAuthenticated && user && user.username && (
                            <li>✅ <strong>Everything looks good!</strong> - User data is properly loaded</li>
                        )}
                    </ul>
                </section>
            </div>
        </div>
    );
};

export default AuthDebug;
