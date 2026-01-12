import { useNavigate } from "react-router-dom";
import { Box, Typography, Button, Container } from "@mui/material";
import { Home as HomeIcon, ArrowBack as ArrowBackIcon, Error as ErrorIcon } from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";

const NotFound = () => {
    usePageTitle("Page Non Trouvée");
    const navigate = useNavigate();

    return (
        <Container maxWidth="md">
            <Box
                sx={{
                    minHeight: { xs: 'calc(100vh - 56px)', sm: 'calc(100vh - 64px)' },
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    px: { xs: 2, sm: 3 },
                    py: { xs: 4, sm: 6, md: 8 },
                }}
            >
                {/* 404 Icon */}
                <Box
                    sx={{
                        mb: { xs: 3, sm: 4, md: 5 },
                        position: 'relative',
                        width: { xs: 140, sm: 180, md: 200 },
                        height: { xs: 140, sm: 180, md: 200 },
                    }}
                >
                    <ErrorIcon
                        sx={{
                            fontSize: { xs: 120, sm: 160, md: 200 },
                            color: 'primary.main',
                            opacity: 0.2,
                        }}
                    />
                    <Typography
                        variant="h1"
                        sx={{
                            position: 'absolute',
                            top: { xs: '95%', sm: '97%' },
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            fontSize: { xs: '3.5rem', sm: '5rem', md: '7rem' },
                            fontWeight: 800,
                            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            letterSpacing: '-0.02em',
                        }}
                    >
                        404
                    </Typography>
                </Box>

                {/* Title */}
                <Typography
                    variant="h3"
                    sx={{
                        fontWeight: 700,
                        mb: { xs: 1.5, sm: 2 },
                        fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                        px: { xs: 1, sm: 0 },
                    }}
                >
                    Page Introuvable
                </Typography>

                {/* Description */}
                <Typography
                    variant="h6"
                    color="text.secondary"
                    sx={{
                        mb: { xs: 3, sm: 4, md: 5 },
                        maxWidth: { xs: '100%', sm: 500, md: 600 },
                        fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                        lineHeight: { xs: 1.5, sm: 1.6 },
                        px: { xs: 1, sm: 2, md: 0 },
                    }}
                >
                    Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
                </Typography>

                {/* Action Buttons */}
                <Box
                    sx={{
                        display: 'flex',
                        gap: { xs: 1.5, sm: 2 },
                        flexDirection: { xs: 'column', sm: 'row' },
                        width: { xs: '100%', sm: 'auto' },
                        px: { xs: 2, sm: 0 },
                    }}
                >
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<HomeIcon />}
                        onClick={() => navigate('/')}
                        sx={{
                            minWidth: { xs: '100%', sm: 200 },
                            py: { xs: 1.25, sm: 1.5 },
                            px: { xs: 3, sm: 4 },
                            fontSize: { xs: '0.95rem', sm: '1rem' },
                            fontWeight: 600,
                            borderRadius: { xs: 1.5, sm: 2 },
                            textTransform: 'none',
                            boxShadow: { xs: 2, sm: 3 },
                            '&:hover': {
                                boxShadow: { xs: 4, sm: 6 },
                                transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.3s ease',
                        }}
                    >
                        Retour à l'accueil
                    </Button>
                    <Button
                        variant="outlined"
                        size="large"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate(-1)}
                        sx={{
                            minWidth: { xs: '100%', sm: 200 },
                            py: { xs: 1.25, sm: 1.5 },
                            px: { xs: 3, sm: 4 },
                            fontSize: { xs: '0.95rem', sm: '1rem' },
                            fontWeight: 600,
                            borderRadius: { xs: 1.5, sm: 2 },
                            textTransform: 'none',
                            borderWidth: 2,
                            '&:hover': {
                                borderWidth: 2,
                                transform: 'translateY(-2px)',
                            },
                            transition: 'all 0.3s ease',
                        }}
                    >
                        Page précédente
                    </Button>
                </Box>
            </Box>
        </Container>
    );
}

export default NotFound;
