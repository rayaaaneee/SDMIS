import { Container, Box, Typography, Button, Card, CardContent } from "@mui/material";
import { Block as BlockIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { usePageTitle } from "@/hooks/use-page-title";

const Forbidden = () => {
    usePageTitle("Accès Refusé");
    const navigate = useNavigate();

    return (
        <Container maxWidth="md" sx={{ py: { xs: 4, sm: 6, md: 8 }, px: { xs: 2, sm: 3 } }}>
            <Card elevation={3} sx={{ textAlign: 'center' }}>
                <CardContent sx={{ py: 6 }}>
                    <Box sx={{ mb: 3 }}>
                        <BlockIcon sx={{ fontSize: 80, color: 'error.main' }} />
                    </Box>
                    <Typography variant="h3" gutterBottom fontWeight={700} color="error">
                        403
                    </Typography>
                    <Typography variant="h5" gutterBottom fontWeight={600}>
                        Accès Refusé
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                        Vous n'avez pas les permissions nécessaires pour accéder à cette page.
                    </Typography>
                    <Button
                        variant="contained"
                        size="large"
                        onClick={() => navigate('/')}
                        sx={{ minWidth: 200 }}
                    >
                        Retour à l'Accueil
                    </Button>
                </CardContent>
            </Card>
        </Container>
    );
};

export default Forbidden;
