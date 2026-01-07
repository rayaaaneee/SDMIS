import { useAuth } from "@/hooks/use-auth";
import {
    Box,
    Paper,
    Typography,
    Button,
    Stack,
    Chip,
    Alert,
} from '@mui/material';
import {
    Login as LoginIcon,
    Logout as LogoutIcon,
} from '@mui/icons-material';

const SignIn = () => {
    
    const { isAuthenticated, user, login, logout } = useAuth();

    const handleLogin = () => {
        login();
    };

    const handleLogout = () => {
        logout();
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                py: 4,
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    borderRadius: 3,
                    maxWidth: 480,
                    width: '100%',
                    mx: 2,
                }}
            >
                <Typography
                    variant="h4"
                    component="h1"
                    gutterBottom
                    fontWeight={700}
                    color="primary"
                    sx={{ mb: 1 }}
                >
                    Connexion
                </Typography>

                {!isAuthenticated && (
                    <Stack spacing={3}>
                        <Typography variant="body1" color="text.secondary">
                            Connecte-toi via Keycloak pour accéder à l'application.
                        </Typography>

                        <Button
                            onClick={handleLogin}
                            variant="contained"
                            color="primary"
                            size="large"
                            fullWidth
                            startIcon={<LoginIcon />}
                            sx={{
                                py: 1.5,
                                fontSize: '1rem',
                                fontWeight: 600,
                            }}
                        >
                            Se connecter
                        </Button>
                    </Stack>
                )}

                {isAuthenticated && user && (
                    <Stack spacing={3}>
                        <Box>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                gutterBottom
                                sx={{ mb: 2 }}
                            >
                                Connecté en tant que
                            </Typography>
                            
                            <Paper
                                elevation={0}
                                sx={{
                                    bgcolor: 'background.default',
                                    p: 2,
                                    borderRadius: 2,
                                    mb: 2,
                                }}
                            >
                                <Stack spacing={1}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography variant="body2" fontWeight={600}>
                                            Nom d'utilisateur:
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {user.username || "N/A"}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography variant="body2" fontWeight={600}>
                                            Email:
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {user.email || "N/A"}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography variant="body2" fontWeight={600}>
                                            Nom:
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {user.name || "N/A"}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Paper>
                            
                            <Alert severity="info" sx={{ fontSize: '0.875rem' }}>
                                💡 Ces données sont stockées dans la variable{' '}
                                <Chip
                                    label="user"
                                    size="small"
                                    sx={{
                                        fontFamily: 'monospace',
                                        fontSize: '0.8rem',
                                        height: 22,
                                    }}
                                />{' '}
                                via useAuth()
                            </Alert>
                        </Box>

                        <Button
                            onClick={handleLogout}
                            variant="outlined"
                            color="error"
                            size="large"
                            fullWidth
                            startIcon={<LogoutIcon />}
                            sx={{
                                py: 1.5,
                                fontSize: '1rem',
                                fontWeight: 500,
                            }}
                        >
                            Se déconnecter
                        </Button>
                    </Stack>
                )}
            </Paper>
        </Box>
    );
};

export default SignIn;
