import { type FC } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Stack,
    useTheme,
} from "@mui/material";
import {
    Dashboard as DashboardIcon,
    LocalFireDepartment as FireIcon,
    DirectionsCar as VehicleIcon,
    Apartment as BarracksIcon,
    Warning as IncidentIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";

const Dashboard: FC = () => {
    usePageTitle("Tableau de Bord");
    const theme = useTheme();
    const navigate = useNavigate();

    const stats = [
        {
            title: "Incidents actifs",
            value: "0",
            icon: <IncidentIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.error.main,
            link: "/dashboard/incidents",
        },
        {
            title: "Véhicules disponibles",
            value: "0",
            icon: <VehicleIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.info.main,
            link: "/dashboard/vehicles",
        },
        {
            title: "Pompiers",
            value: "0",
            icon: <FireIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.warning.main,
            link: "/dashboard/firefighters",
        },
        {
            title: "Casernes",
            value: "0",
            icon: <BarracksIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.success.main,
            link: "/dashboard/barracks",
        },
    ];

    return (
        <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3, md: 4 }, px: { xs: 2, sm: 3 } }}>
            {/* Page Header */}
            <Stack spacing={{ xs: 2, sm: 3 }} sx={{ mb: { xs: 3, sm: 4 } }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, sm: 2 }, flexWrap: "wrap" }}>
                    <DashboardIcon
                        sx={{
                            fontSize: { xs: 32, sm: 40 },
                            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            color: "white",
                            p: 1,
                            borderRadius: 2,
                        }}
                    />
                    <Box>
                        <Typography
                            variant="h3"
                            sx={{
                                fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
                                fontWeight: 700,
                                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Tableau de bord
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Aperçu du système et statistiques
                        </Typography>
                    </Box>
                </Box>
            </Stack>

            {/* Statistics Cards */}
            <Grid container spacing={{ xs: 2, sm: 3 }}>
                {stats.map((stat) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
                        <Card
                            elevation={3}
                            onClick={() => stat.link && navigate(stat.link)}
                            sx={{
                                height: "100%",
                                minHeight: { xs: 120, sm: 140 },
                                transition: "transform 0.2s, box-shadow 0.2s",
                                cursor: stat.link ? "pointer" : "default",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: theme.shadows[8],
                                },
                            }}
                        >
                            <CardContent>
                                <Stack spacing={2}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "flex-start",
                                        }}
                                    >
                                        <Box>
                                            <Typography
                                                variant="overline"
                                                color="text.secondary"
                                                sx={{ fontWeight: 600 }}
                                            >
                                                {stat.title}
                                            </Typography>
                                            <Typography
                                                variant="h3"
                                                sx={{
                                                    fontWeight: 700,
                                                    color: stat.color,
                                                }}
                                            >
                                                {stat.value}
                                            </Typography>
                                        </Box>
                                        <Box
                                            sx={{
                                                color: stat.color,
                                                opacity: 0.8,
                                            }}
                                        >
                                            {stat.icon}
                                        </Box>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Coming Soon Section */}
            <Box sx={{ mt: 4 }}>
                <Card elevation={3}>
                    <CardContent>
                        <Stack spacing={2} alignItems="center" sx={{ py: 4 }}>
                            <DashboardIcon sx={{ fontSize: 60, color: "text.secondary" }} />
                            <Typography variant="h5" color="text.secondary">
                                More Dashboard Features Coming Soon
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Charts, graphs, and real-time statistics will be added here.
                            </Typography>
                        </Stack>
                    </CardContent>
                </Card>
            </Box>
        </Container>
    );
};

export default Dashboard;
