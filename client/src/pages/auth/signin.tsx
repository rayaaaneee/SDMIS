import { useAuth } from "@/hooks/use-auth";
import keycloak from "@/auth/keycloak";
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Typography,
    Stack,
    Divider,
    Chip,
} from "@mui/material";
import {
    Login as LoginIcon,
    Logout as LogoutIcon,
    Person as PersonIcon,
    Email as EmailIcon,
    Badge as BadgeIcon,
    PersonAdd as PersonAddIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";

const SignIn = () => {
    usePageTitle("Connexion");
    const { isAuthenticated, user, login, logout } = useAuth();

    const handleLogin = () => {
        login();
    };

    const handleLogout = () => {
        logout();
    };

    const handleSignUp = () => {
        keycloak.register();
    };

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
                            py: { xs: 3, sm: 4 },
                            px: { xs: 2, sm: 3 },
                            textAlign: 'center',
                        }}
                    >
                        <Typography
                            variant="h3"
                            component="h1"
                            fontWeight={700}
                            gutterBottom
                            sx={{ fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' } }}
                        >
                            SDMIS
                        </Typography>
                        <Typography variant="subtitle1" sx={{ opacity: 0.95 }}>
                            Gestion Intelligente des Données pour les Services d'Incident
                        </Typography>
                    </Box>

                    <CardContent sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                        {!isAuthenticated ? (
                            <Stack spacing={{ xs: 2, sm: 3 }}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="h5" fontWeight={600} gutterBottom>
                                        Connexion
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Connectez-vous via Keycloak pour accéder à l'application
                                    </Typography>
                                </Box>

                                <Divider>
                                    <Chip label="Authentification Sécurisée" size="small" />
                                </Divider>

                                <Button
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    startIcon={<LoginIcon />}
                                    onClick={handleLogin}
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
                                    Se connecter avec Keycloak
                                </Button>

                                <Box
                                    sx={{
                                        mt: 2,
                                        p: 2,
                                        bgcolor: 'info.lighter',
                                        borderRadius: 2,
                                        border: '1px solid',
                                        borderColor: 'info.light',
                                    }}
                                >
                                    <Typography variant="body2" textAlign="center" color="info.dark">
                                        <strong>Info :</strong> Vous serez redirigé vers la page de connexion Keycloak.
                                    </Typography>
                                </Box>

                                <Divider>
                                    <Chip label="ou" size="small" />
                                </Divider>

                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Pas encore de compte ?
                                    </Typography>
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        size="large"
                                        startIcon={<PersonAddIcon />}
                                        onClick={handleSignUp}
                                        sx={{
                                            mt: 1,
                                            py: 1.5,
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            borderColor: 'primary.main',
                                            color: 'primary.main',
                                            '&:hover': {
                                                borderColor: 'primary.dark',
                                                bgcolor: 'primary.lighter',
                                            },
                                        }}
                                    >
                                        Créer un compte
                                    </Button>
                                </Box>
                            </Stack>
                        ) : (
                            <Stack spacing={3}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="h5" fontWeight={600} gutterBottom>
                                        Déjà Connecté
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Vous êtes actuellement authentifié
                                    </Typography>
                                </Box>

                                <Divider />

                                {user && (
                                    <Card variant="outlined" sx={{ bgcolor: 'background.default' }}>
                                        <CardContent>
                                            <Stack spacing={2}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <BadgeIcon color="primary" />
                                                    <Box>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Nom d'utilisateur
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {user.username || "Non défini"}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Divider />

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <EmailIcon color="primary" />
                                                    <Box>
                                                        <Typography variant="caption" color="text.secondary">
                                                            E-mail
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {user.email || "Non défini"}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Divider />

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <PersonIcon color="primary" />
                                                    <Box>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Nom complet
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {user.name || "Non défini"}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Stack>
                                        </CardContent>
                                    </Card>
                                )}

                                <Box
                                    sx={{
                                        p: 2,
                                        bgcolor: 'grey.100',
                                        borderRadius: 2,
                                        border: '1px solid',
                                        borderColor: 'grey.300',
                                    }}
                                >
                                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                        💡 Ces données proviennent du hook <code style={{
                                            background: '#e0e7ff',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            color: '#3b82f6',
                                            fontWeight: 600,
                                        }}>useAuth()</code>
                                    </Typography>
                                </Box>

                                <Button
                                    fullWidth
                                    variant="outlined"
                                    size="large"
                                    startIcon={<LogoutIcon />}
                                    onClick={handleLogout}
                                    sx={{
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
                            </Stack>
                        )}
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
};

export default SignIn;
