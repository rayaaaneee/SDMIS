import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { 
    Box, 
    Card, 
    CardContent, 
    Container,
    Typography, 
    TextField, 
    Button, 
    Alert, 
    CircularProgress,
    Stack,
    Divider,
    Chip,
} from "@mui/material";
import {
    Security as SecurityIcon,
    Check as CheckIcon,
    Logout as LogoutIcon,
} from "@mui/icons-material";
import { useAuth } from "@/hooks/use-auth";
import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";
import { usePageTitle } from "@/hooks/use-page-title";

export default function Verify2FA() {
    usePageTitle("Vérification 2FA");
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { complete2FA, logout, user, isAuthenticated, isLoading, requires2FA, is2FAVerified } = useAuth();
    const inputRef = useRef<HTMLInputElement>(null);

    // Get return URL but filter out auth pages
    const rawReturnUrl = searchParams.get("returnUrl") || "/";
    const returnUrl = rawReturnUrl.startsWith("/auth") ? "/" : rawReturnUrl;

    // Redirect to signin if not authenticated, or to home if 2FA already verified
    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                navigate("/auth/signin", { replace: true });
            } else if (!requires2FA || is2FAVerified) {
                navigate("/", { replace: true });
            }
        }
    }, [isAuthenticated, isLoading, navigate, requires2FA, is2FAVerified]);

    useEffect(() => {
        // Focus the input on mount
        if (isAuthenticated && requires2FA && !is2FAVerified) {
            inputRef.current?.focus();
        }
    }, [isAuthenticated, requires2FA, is2FAVerified]);

    // Use useCallback to have a stable reference that can receive code as parameter
    const handleVerify = useCallback(async (codeToVerify?: string) => {
        const cleanCode = (codeToVerify || code).replace(/\s/g, "").toUpperCase();
        
        // Accept 6-character code (TOTP numeric or recovery alphanumeric code)
        if (cleanCode.length !== 6 || !/^[A-Z0-9]+$/.test(cleanCode)) {
            setError("Veuillez entrer un code valide à 6 caractères");
            return;
        }

        setIsVerifying(true);
        setError(null);

        try {
            const response = await fetchWithAuth(getApiUrl("/api/user/2fa/login-verify"), {
                method: "POST",
                body: JSON.stringify({ code: cleanCode }),
            });
            
            const data = await response.json();
            
            if (response.ok && data.success === "true") {
                // Mark 2FA as verified
                complete2FA();
                navigate(returnUrl, { replace: true });
            } else {
                setError(data.message || "Code invalide. Veuillez réessayer.");
                setCode("");
                inputRef.current?.focus();
            }
        } catch (err) {
            console.error("2FA verification failed:", err);
            setError("La vérification a échoué. Veuillez réessayer.");
            setCode("");
            inputRef.current?.focus();
        } finally {
            setIsVerifying(false);
        }
    }, [code, complete2FA, navigate, returnUrl]);

    const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6);
        setCode(value);
        setError(null);
        
        // Auto-submit when 6 characters are entered
        if (value.length === 6) {
            setTimeout(() => handleVerify(value), 100);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && code.length === 6) {
            handleVerify(code);
        }
    };

    const handleLogout = () => {
        logout();
    };

    // Show loading while checking auth or if user shouldn't be on this page
    if (isLoading || !isAuthenticated || !requires2FA || is2FAVerified) {
        return (
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'background.default',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                backgroundImage: (theme) =>
                    `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.primary.dark}10 100%)`,
            }}
        >
            <Container maxWidth="sm" sx={{ px: { xs: 2, sm: 3 } }}>
                <Card
                    elevation={8}
                    sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                            py: { xs: 1, sm: 2 },
                            px: { xs: 2, sm: 3 },
                            textAlign: 'center',
                        }}
                    >
                        <Typography
                            variant="h3"
                            component="h3"
                            fontWeight={700}
                            gutterBottom
                            margin={0}
                            sx={{ fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' } }}
                        >
                            SDMIS
                        </Typography>
                    </Box>

                    <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                        <Stack spacing={{ xs: 2, sm: 3 }}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
                                    <SecurityIcon sx={{ fontSize: 26, color: 'primary.main' }} />
                                    <Typography variant="h5" fontWeight={600}>
                                        Authentification à deux facteurs
                                    </Typography>
                                </Box>
                                <Typography variant="body1" color="text.secondary">
                                    {user?.username && (
                                        <>Connecté en tant que <strong>{user.username}</strong><br /></>
                                    )}
                                    Entrez le code à 6 caractères de votre application d'authentification ou un code de récupération.
                                </Typography>
                            </Box>

                            <Divider>
                                <Chip label="Code de vérification" size="small" />
                            </Divider>

                            {error && (
                                <Alert severity="error">
                                    {error}
                                </Alert>
                            )}

                            <Box sx={{ display: "flex", justifyContent: "center" }}>
                                <TextField
                                    inputRef={inputRef}
                                    type="text"
                                    inputMode="text"
                                    inputProps={{
                                        maxLength: 6,
                                        style: { 
                                            textAlign: "center", 
                                            fontSize: "1.75rem", 
                                            letterSpacing: "0.5em",
                                            fontFamily: "monospace",
                                            fontWeight: 600,
                                            textTransform: "uppercase",
                                        },
                                    }}
                                    value={code}
                                    onChange={handleCodeChange}
                                    onKeyDown={handleKeyDown}
                                    disabled={isVerifying}
                                    placeholder="A1B2C3"
                                    autoComplete="one-time-code"
                                    sx={{ 
                                        width: 240,
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                        },
                                        '& input::placeholder': {
                                            textAlign: 'center',
                                            fontSize: '1.75rem',
                                            letterSpacing: '0.5em',
                                            paddingLeft: '0.35em',
                                            fontFamily: 'monospace',
                                            fontWeight: 600,
                                            opacity: 0.5,
                                            textTransform: 'uppercase',
                                        },
                                    }}
                                />
                            </Box>

                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                startIcon={isVerifying ? <CircularProgress size={20} color="inherit" /> : <CheckIcon />}
                                onClick={() => handleVerify(code)}
                                disabled={code.length !== 6 || isVerifying}
                                sx={{
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                    boxShadow: 3,
                                    '&:hover': {
                                        boxShadow: 6,
                                    },
                                }}
                            >
                                {isVerifying ? "Vérification en cours..." : "Vérifier"}
                            </Button>

                            <Box
                                sx={{
                                    p: 2,
                                    bgcolor: 'info.lighter',
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: 'info.light',
                                }}
                            >
                                <Typography variant="body2" textAlign="center" color="info.dark">
                                    <strong>Info :</strong> Ouvrez votre application d'authentification (Google Authenticator, Authy, etc.) pour voir votre code, ou utilisez un code de récupération.
                                </Typography>
                            </Box>

                            <Divider>
                                <Chip label="ou" size="small" />
                            </Divider>

                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Pas accès à votre application d'authentification ?
                                </Typography>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    size="large"
                                    startIcon={<LogoutIcon />}
                                    onClick={handleLogout}
                                    sx={{
                                        mt: 1,
                                        py: 1.5,
                                        borderRadius: 2,
                                        textTransform: 'none',
                                        fontSize: '1rem',
                                        fontWeight: 600,
                                        color: '#ec4899',
                                        borderColor: '#ec4899',
                                        '&:hover': {
                                            borderColor: '#db2777',
                                            bgcolor: 'rgba(236, 72, 153, 0.04)',
                                        },
                                    }}
                                >
                                    Se déconnecter
                                </Button>
                            </Box>
                        </Stack>
                    </CardContent>

                    {/* Footer */}
                    <Box
                        sx={{
                            bgcolor: 'grey.100',
                            py: 2,
                            px: 3,
                            textAlign: 'center',
                            borderTop: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Typography variant="caption" color="text.secondary">
                            © 2026 SDMIS - Système de Gestion des Données d'Incident
                        </Typography>
                    </Box>
                </Card>
            </Container>
        </Box>
    );
}
