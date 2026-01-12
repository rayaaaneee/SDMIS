import { type FC, useState, useEffect } from "react";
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
    Skeleton,
    Chip,
    LinearProgress,
    Avatar,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Divider,
    Alert,
} from "@mui/material";
import {
    Dashboard as DashboardIcon,
    LocalFireDepartment as FireIcon,
    DirectionsCar as VehicleIcon,
    Apartment as BarracksIcon,
    Warning as IncidentIcon,
    CheckCircle as AvailableIcon,
    Cancel as UnavailableIcon,
    TrendingUp as TrendingUpIcon,
    AccessTime as TimeIcon,
    Group as GroupIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import { getAllVehicles, getAllBarracks, getAllFirefighters } from "@/lib/adminApi";
import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";
import type { Incident } from "@/types/domain";

interface DashboardStats {
    incidents: { total: number; active: number };
    vehicles: { total: number; available: number };
    firefighters: { total: number };
    barracks: { total: number; totalCapacity: number };
}

interface RecentIncident {
    id: number;
    type: string;
    status: string;
    severity: number;
}

const Dashboard: FC = () => {
    usePageTitle("Tableau de Bord");
    const theme = useTheme();
    const navigate = useNavigate();
    
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentIncidents, setRecentIncidents] = useState<RecentIncident[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch all data in parallel with better error handling
                const [vehiclesRes, barracksRes, firefightersRes, incidentsRes] = await Promise.all([
                    getAllVehicles().catch((err) => {
                        console.error('Failed to fetch vehicles:', err);
                        return [];
                    }),
                    getAllBarracks().catch((err) => {
                        console.error('Failed to fetch barracks:', err);
                        return [];
                    }),
                    getAllFirefighters().catch((err) => {
                        console.error('Failed to fetch firefighters:', err);
                        return [];
                    }),
                    fetchWithAuth(getApiUrl("/api/incidents"))
                        .then(res => {
                            if (!res.ok) {
                                console.error('Incidents API error:', res.status, res.statusText);
                                return [];
                            }
                            return res.json();
                        })
                        .catch((err) => {
                            console.error('Failed to fetch incidents:', err);
                            return [];
                        }),
                ]);

                console.log('Dashboard data loaded:', {
                    vehicles: vehiclesRes?.length ?? 0,
                    barracks: barracksRes?.length ?? 0,
                    firefighters: firefightersRes?.length ?? 0,
                    incidents: incidentsRes?.length ?? 0,
                });

                const vehicles = Array.isArray(vehiclesRes) ? vehiclesRes : [];
                const barracks = Array.isArray(barracksRes) ? barracksRes : [];
                const firefighters = Array.isArray(firefightersRes) ? firefightersRes : [];
                const incidents = Array.isArray(incidentsRes) ? incidentsRes as Incident[] : [];

                // Calculate statistics
                // Note: getAllVehicles converts availability to "available"/"unavailable" strings
                const availableVehicles = vehicles.filter(v => v.availability === "available");
                const activeIncidents = incidents.filter(i => i.status !== 'CLOTURE' && i.status !== 'CLOSED');
                const totalCapacity = barracks.reduce((sum, b) => sum + (b.parkingCapacity || 0), 0);

                setStats({
                    incidents: { total: incidents.length, active: activeIncidents.length },
                    vehicles: { total: vehicles.length, available: availableVehicles.length },
                    firefighters: { total: firefighters.length },
                    barracks: { total: barracks.length, totalCapacity },
                });

                // Get recent incidents (last 5)
                const recent = incidents
                    .slice(0, 5)
                    .map(i => ({
                        id: i.id || 0,
                        type: i.typeIncident?.nom || i.typeIncident?.name || i.type || 'Incident',
                        status: i.status || 'UNKNOWN',
                        severity: i.severity || i.gravite || 1,
                    }));
                setRecentIncidents(recent);

            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
                setError('Erreur lors du chargement des données');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
        
        // Refresh every 30 seconds
        const interval = setInterval(fetchDashboardData, 30000);
        return () => clearInterval(interval);
    }, []);

    const statCards = [
        {
            title: "Incidents actifs",
            value: stats?.incidents.active ?? 0,
            subtitle: `${stats?.incidents.total ?? 0} total`,
            icon: <IncidentIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.error.main,
            bgColor: theme.palette.error.light,
            link: "/dashboard/incidents",
        },
        {
            title: "Véhicules disponibles",
            value: stats?.vehicles.available ?? 0,
            subtitle: `${stats?.vehicles.total ?? 0} total`,
            icon: <VehicleIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.info.main,
            bgColor: theme.palette.info.light,
            link: "/dashboard/vehicles",
            progress: stats ? (stats.vehicles.available / Math.max(stats.vehicles.total, 1)) * 100 : 0,
        },
        {
            title: "Pompiers",
            value: stats?.firefighters.total ?? 0,
            subtitle: "Effectif total",
            icon: <FireIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.warning.main,
            bgColor: theme.palette.warning.light,
            link: "/dashboard/firefighters",
        },
        {
            title: "Casernes",
            value: stats?.barracks.total ?? 0,
            subtitle: `${stats?.barracks.totalCapacity ?? 0} places`,
            icon: <BarracksIcon sx={{ fontSize: 40 }} />,
            color: theme.palette.success.main,
            bgColor: theme.palette.success.light,
            link: "/dashboard/barracks",
        },
    ];

    const getSeverityColor = (severity: number) => {
        if (severity >= 4) return 'error';
        if (severity >= 2) return 'warning';
        return 'info';
    };

    const getStatusLabel = (status: string) => {
        const statusMap: Record<string, { label: string; color: 'success' | 'warning' | 'error' | 'info' | 'default' }> = {
            'EN_COURS': { label: 'En cours', color: 'warning' },
            'ACTIVE': { label: 'Actif', color: 'error' },
            'CLOTURE': { label: 'Clôturé', color: 'success' },
            'CLOSED': { label: 'Clôturé', color: 'success' },
            'PENDING': { label: 'En attente', color: 'info' },
        };
        return statusMap[status] || { label: status, color: 'default' as const };
    };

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
                            Aperçu du système et statistiques en temps réel
                        </Typography>
                    </Box>
                </Box>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Statistics Cards */}
            <Grid container spacing={{ xs: 2, sm: 3 }}>
                {statCards.map((stat) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
                        <Card
                            elevation={3}
                            onClick={() => stat.link && navigate(stat.link)}
                            sx={{
                                height: "100%",
                                minHeight: { xs: 140, sm: 160 },
                                transition: "transform 0.2s, box-shadow 0.2s",
                                cursor: stat.link ? "pointer" : "default",
                                position: "relative",
                                overflow: "hidden",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: theme.shadows[8],
                                },
                            }}
                        >

                            <CardContent sx={{ position: "relative" }}>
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
                                                sx={{ fontWeight: 600, letterSpacing: 1 }}
                                            >
                                                {stat.title}
                                            </Typography>
                                            {loading ? (
                                                <Skeleton variant="text" width={60} height={50} />
                                            ) : (
                                                <Typography
                                                    variant="h3"
                                                    sx={{
                                                        fontWeight: 700,
                                                        color: stat.color,
                                                    }}
                                                >
                                                    {stat.value}
                                                </Typography>
                                            )}
                                            <Typography variant="caption" color="text.secondary">
                                                {stat.subtitle}
                                            </Typography>
                                        </Box>
                                        <Avatar
                                            sx={{
                                                bgcolor: stat.bgColor,
                                                color: stat.color,
                                                width: 56,
                                                height: 56,
                                            }}
                                        >
                                            {stat.icon}
                                        </Avatar>
                                    </Box>
                                    {stat.progress !== undefined && (
                                        <Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={stat.progress}
                                                sx={{
                                                    height: 6,
                                                    borderRadius: 3,
                                                    bgcolor: `${stat.color}20`,
                                                    '& .MuiLinearProgress-bar': {
                                                        bgcolor: stat.color,
                                                        borderRadius: 3,
                                                    }
                                                }}
                                            />
                                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                                {Math.round(stat.progress)}% disponibles
                                            </Typography>
                                        </Box>
                                    )}
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Secondary Content Row */}
            <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: 1 }}>
                {/* Recent Incidents */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card elevation={3} sx={{ height: "100%" }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <TimeIcon color="primary" />
                                <Typography variant="h6" fontWeight={600}>
                                    Incidents récents
                                </Typography>
                            </Box>
                            {loading ? (
                                <Stack spacing={2}>
                                    {[1, 2, 3].map(i => (
                                        <Skeleton key={i} variant="rectangular" height={60} sx={{ borderRadius: 1 }} />
                                    ))}
                                </Stack>
                            ) : recentIncidents.length > 0 ? (
                                <List disablePadding>
                                    {recentIncidents.map((incident, index) => {
                                        const statusInfo = getStatusLabel(incident.status);
                                        return (
                                            <Box key={incident.id}>
                                                <ListItem
                                                    sx={{
                                                        px: 0,
                                                        cursor: 'pointer',
                                                        '&:hover': { bgcolor: 'action.hover' },
                                                        borderRadius: 1,
                                                    }}
                                                    onClick={() => navigate(`/dashboard/incident/${incident.id}`)}
                                                >
                                                    <ListItemAvatar sx={{ marginLeft: 2 }}>
                                                        <Avatar sx={{ bgcolor: theme.palette[getSeverityColor(incident.severity)].light }}>
                                                            <IncidentIcon sx={{ color: theme.palette[getSeverityColor(incident.severity)].main }} />
                                                        </Avatar>
                                                    </ListItemAvatar>
                                                    <ListItemText
                                                        primary={
                                                            <Typography variant="body1" fontWeight={500}>
                                                                {incident.type}
                                                            </Typography>
                                                        }
                                                        secondary={`Incident #${incident.id} • Gravité ${incident.severity}/5`}
                                                    />
                                                    <Chip
                                                        sx={{ marginRight: 2 }}
                                                        label={statusInfo.label}
                                                        color={statusInfo.color}
                                                        size="small"
                                                    />
                                                </ListItem>
                                                {index < recentIncidents.length - 1 && <Divider />}
                                            </Box>
                                        );
                                    })}
                                </List>
                            ) : (
                                <Box sx={{ py: 4, textAlign: 'center' }}>
                                    <AvailableIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                                    <Typography color="text.secondary">
                                        Aucun incident récent
                                    </Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Quick Stats / Overview */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card elevation={3} sx={{ height: "100%" }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <TrendingUpIcon color="primary" />
                                <Typography variant="h6" fontWeight={600}>
                                    Vue d'ensemble
                                </Typography>
                            </Box>
                            
                            <Stack spacing={2}>
                                {/* Vehicle availability */}
                                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Disponibilité des véhicules
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600} color="info.main">
                                            {loading ? '-' : `${stats?.vehicles.available}/${stats?.vehicles.total}`}
                                        </Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={stats ? (stats.vehicles.available / Math.max(stats.vehicles.total, 1)) * 100 : 0}
                                        sx={{ height: 8, borderRadius: 4 }}
                                        color="info"
                                    />
                                </Box>

                                {/* Incidents status */}
                                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Incidents en cours
                                        </Typography>
                                        <Chip
                                            icon={stats?.incidents.active ? <UnavailableIcon /> : <AvailableIcon />}
                                            label={loading ? '-' : stats?.incidents.active || 'Aucun'}
                                            color={stats?.incidents.active ? 'error' : 'success'}
                                            size="small"
                                        />
                                    </Box>
                                </Box>

                                {/* Personnel overview */}
                                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <GroupIcon color="warning" />
                                            <Typography variant="body2" color="text.secondary">
                                                Effectif total
                                            </Typography>
                                        </Box>
                                        <Typography variant="h6" fontWeight={600} color="warning.main">
                                            {loading ? '-' : stats?.firefighters.total} pompiers
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Barracks capacity */}
                                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <BarracksIcon color="success" />
                                            <Typography variant="body2" color="text.secondary">
                                                Capacité totale
                                            </Typography>
                                        </Box>
                                        <Typography variant="h6" fontWeight={600} color="success.main">
                                            {loading ? '-' : stats?.barracks.totalCapacity} places
                                        </Typography>
                                    </Box>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Quick Statistics */}
            <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: 1 }}>
                <Grid size={{ xs: 12 }}>
                    <Card elevation={3}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                                <TrendingUpIcon color="primary" />
                                <Typography variant="h6" fontWeight={600}>
                                    Statistiques rapides
                                </Typography>
                            </Box>
                            
                            <Grid container spacing={2}>
                                {/* Véhicules en intervention */}
                                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box sx={{ 
                                        p: 2, 
                                        bgcolor: 'error.light', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        opacity: 0.9,
                                    }}>
                                        <Typography variant="h4" fontWeight={700} color="error.dark">
                                            {loading ? '-' : (stats?.vehicles.total ?? 0) - (stats?.vehicles.available ?? 0)}
                                        </Typography>
                                        <Typography variant="caption" color="error.dark" fontWeight={500}>
                                            Véhicules en intervention
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Taux de disponibilité */}
                                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box sx={{ 
                                        p: 2, 
                                        bgcolor: 'info.light', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        opacity: 0.9,
                                    }}>
                                        <Typography variant="h4" fontWeight={700} color="info.dark">
                                            {loading ? '-' : `${Math.round((stats?.vehicles.available ?? 0) / Math.max(stats?.vehicles.total ?? 1, 1) * 100)}%`}
                                        </Typography>
                                        <Typography variant="caption" color="info.dark" fontWeight={500}>
                                            Taux disponibilité
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Incidents clôturés */}
                                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box sx={{ 
                                        p: 2, 
                                        bgcolor: 'success.light', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        opacity: 0.9,
                                    }}>
                                        <Typography variant="h4" fontWeight={700} color="success.dark">
                                            {loading ? '-' : (stats?.incidents.total ?? 0) - (stats?.incidents.active ?? 0)}
                                        </Typography>
                                        <Typography variant="caption" color="success.dark" fontWeight={500}>
                                            Incidents clôturés
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Pompiers par caserne */}
                                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box sx={{ 
                                        p: 2, 
                                        bgcolor: 'warning.light', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        opacity: 0.9,
                                    }}>
                                        <Typography variant="h4" fontWeight={700} color="warning.dark">
                                            {loading ? '-' : Math.round((stats?.firefighters.total ?? 0) / Math.max(stats?.barracks.total ?? 1, 1))}
                                        </Typography>
                                        <Typography variant="caption" color="warning.dark" fontWeight={500}>
                                            Pompiers / caserne
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Véhicules par caserne */}
                                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box sx={{ 
                                        p: 2, 
                                        bgcolor: 'primary.light', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        opacity: 0.9,
                                    }}>
                                        <Typography variant="h4" fontWeight={700} color="primary.dark">
                                            {loading ? '-' : Math.round((stats?.vehicles.total ?? 0) / Math.max(stats?.barracks.total ?? 1, 1))}
                                        </Typography>
                                        <Typography variant="caption" color="primary.dark" fontWeight={500}>
                                            Véhicules / caserne
                                        </Typography>
                                    </Box>
                                </Grid>

                                {/* Capacité utilisée */}
                                <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                                    <Box sx={{ 
                                        p: 2, 
                                        bgcolor: 'secondary.light', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        opacity: 0.9,
                                    }}>
                                        <Typography variant="h4" fontWeight={700} color="secondary.dark">
                                            {loading ? '-' : `${Math.round((stats?.vehicles.total ?? 0) / Math.max(stats?.barracks.totalCapacity ?? 1, 1) * 100)}%`}
                                        </Typography>
                                        <Typography variant="caption" color="secondary.dark" fontWeight={500}>
                                            Capacité parking
                                        </Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Container>
    );
};

export default Dashboard;
