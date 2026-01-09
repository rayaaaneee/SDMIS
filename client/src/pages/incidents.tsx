import { type FC, useState } from "react";
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    Stack,
    useTheme,
    Chip,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    TextField,
    InputAdornment,
    Tabs,
    Tab,
} from "@mui/material";
import {
    Warning as IncidentIcon,
    Search as SearchIcon,
    Visibility as ViewIcon,
    LocalFireDepartment as FireIcon,
    WaterDrop as WaterIcon,
    Healing as MedicalIcon,
    Speed as SpeedIcon,
} from "@mui/icons-material";

interface Incident {
    id: number;
    type: string;
    severity: "low" | "medium" | "high" | "critical";
    location: string;
    status: "active" | "pending" | "resolved";
    timestamp: string;
    teams: number;
}

const Incidents: FC = () => {
    const theme = useTheme();
    const [searchQuery, setSearchQuery] = useState("");
    const [tabValue, setTabValue] = useState(0);

    const incidents: Incident[] = [
        {
            id: 1001,
            type: "Fire",
            severity: "high",
            location: "123 Main Street, Lyon",
            status: "active",
            timestamp: "2026-01-09 14:30",
            teams: 2,
        },
        {
            id: 1002,
            type: "Medical",
            severity: "critical",
            location: "45 Park Avenue, Lyon",
            status: "active",
            timestamp: "2026-01-09 14:15",
            teams: 1,
        },
        {
            id: 1003,
            type: "Water Leak",
            severity: "medium",
            location: "78 River Road, Lyon",
            status: "pending",
            timestamp: "2026-01-09 13:45",
            teams: 0,
        },
        {
            id: 1004,
            type: "Fire",
            severity: "low",
            location: "12 Oak Street, Lyon",
            status: "resolved",
            timestamp: "2026-01-09 12:30",
            teams: 1,
        },
    ];

    const filteredIncidents = incidents.filter((incident) => {
        const matchesSearch =
            incident.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
            incident.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
            incident.id.toString().includes(searchQuery);

        const matchesTab =
            tabValue === 0 ||
            (tabValue === 1 && incident.status === "active") ||
            (tabValue === 2 && incident.status === "pending") ||
            (tabValue === 3 && incident.status === "resolved");

        return matchesSearch && matchesTab;
    });

    const getSeverityColor = (severity: Incident["severity"]) => {
        switch (severity) {
            case "critical":
                return "error";
            case "high":
                return "warning";
            case "medium":
                return "info";
            default:
                return "success";
        }
    };

    const getStatusColor = (status: Incident["status"]) => {
        switch (status) {
            case "active":
                return "error";
            case "pending":
                return "warning";
            default:
                return "success";
        }
    };

    const getIncidentIcon = (type: string) => {
        if (type.toLowerCase().includes("fire")) return <FireIcon />;
        if (type.toLowerCase().includes("water")) return <WaterIcon />;
        if (type.toLowerCase().includes("medical")) return <MedicalIcon />;
        return <SpeedIcon />;
    };

    const stats = [
        {
            label: "Total Incidents",
            value: incidents.length,
            color: theme.palette.primary.main,
        },
        {
            label: "Active",
            value: incidents.filter((i) => i.status === "active").length,
            color: theme.palette.error.main,
        },
        {
            label: "Pending",
            value: incidents.filter((i) => i.status === "pending").length,
            color: theme.palette.warning.main,
        },
        {
            label: "Resolved Today",
            value: incidents.filter((i) => i.status === "resolved").length,
            color: theme.palette.success.main,
        },
    ];

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            {/* Page Header */}
            <Stack spacing={3} sx={{ mb: 4 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <IncidentIcon
                        sx={{
                            fontSize: 40,
                            background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
                            color: "white",
                            p: 1,
                            borderRadius: 2,
                        }}
                    />
                    <Box>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 700,
                                background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Incidents
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Monitor and manage emergency incidents
                        </Typography>
                    </Box>
                </Box>
            </Stack>

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {stats.map((stat) => (
                    <Grid item xs={12} sm={6} md={3} key={stat.label}>
                        <Card elevation={3}>
                            <CardContent>
                                <Typography
                                    variant="overline"
                                    color="text.secondary"
                                    sx={{ fontWeight: 600 }}
                                >
                                    {stat.label}
                                </Typography>
                                <Typography
                                    variant="h3"
                                    sx={{ fontWeight: 700, color: stat.color }}
                                >
                                    {stat.value}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Search and Filters */}
            <Card elevation={3} sx={{ mb: 3 }}>
                <CardContent>
                    <Stack spacing={2}>
                        <TextField
                            fullWidth
                            placeholder="Search by ID, type, or location..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <Tabs
                            value={tabValue}
                            onChange={(_, newValue) => setTabValue(newValue)}
                            variant="fullWidth"
                        >
                            <Tab label={`All (${incidents.length})`} />
                            <Tab
                                label={`Active (${
                                    incidents.filter((i) => i.status === "active").length
                                })`}
                            />
                            <Tab
                                label={`Pending (${
                                    incidents.filter((i) => i.status === "pending").length
                                })`}
                            />
                            <Tab
                                label={`Resolved (${
                                    incidents.filter((i) => i.status === "resolved").length
                                })`}
                            />
                        </Tabs>
                    </Stack>
                </CardContent>
            </Card>

            {/* Incidents Table */}
            <Card elevation={3}>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: "primary.main" }}>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    ID
                                </TableCell>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    Type
                                </TableCell>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    Severity
                                </TableCell>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    Location
                                </TableCell>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    Status
                                </TableCell>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    Timestamp
                                </TableCell>
                                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                                    Teams
                                </TableCell>
                                <TableCell
                                    sx={{ color: "white", fontWeight: 600 }}
                                    align="center"
                                >
                                    Actions
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredIncidents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        <Stack spacing={2} alignItems="center">
                                            <IncidentIcon
                                                sx={{ fontSize: 60, color: "text.secondary" }}
                                            />
                                            <Typography variant="h6" color="text.secondary">
                                                No incidents found
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                {searchQuery
                                                    ? "Try adjusting your search criteria"
                                                    : "No incidents match the selected filter"}
                                            </Typography>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredIncidents.map((incident) => (
                                    <TableRow
                                        key={incident.id}
                                        hover
                                        sx={{
                                            "&:hover": { bgcolor: "action.hover" },
                                        }}
                                    >
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                            >
                                                #{incident.id}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 1,
                                                }}
                                            >
                                                {getIncidentIcon(incident.type)}
                                                <Typography variant="body2">
                                                    {incident.type}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={incident.severity.toUpperCase()}
                                                color={getSeverityColor(incident.severity)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {incident.location}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={incident.status.toUpperCase()}
                                                color={getStatusColor(incident.status)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {incident.timestamp}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={`${incident.teams} Team${
                                                    incident.teams !== 1 ? "s" : ""
                                                }`}
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                title="View Details"
                                            >
                                                <ViewIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </Container>
    );
};

export default Incidents;
