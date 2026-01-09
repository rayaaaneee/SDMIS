import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  IconButton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
  useTheme,
  InputAdornment,
} from "@mui/material";
import {
  Warning as IncidentIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  LocalFireDepartment as FireIcon,
  Water as WaterIcon,
  MedicalServices as MedicalIcon,
  Speed as SpeedIcon,
} from "@mui/icons-material";
import { useState } from "react";
import { BackButton } from "@/components/BackButton";
import { usePageTitle } from "@/hooks/use-page-title";

interface Incident {
  id: string;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  location: string;
  status: "active" | "pending" | "resolved";
  timestamp: string;
  teams: number;
}

export default function DashboardIncidents() {
  usePageTitle("Incidents");
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [tabValue, setTabValue] = useState(0);

  // Sample data - will be replaced with API call
  const incidents: Incident[] = [
    {
      id: "INC-001",
      type: "fire",
      severity: "high",
      location: "123 Rue de la République, Lyon",
      status: "active",
      timestamp: "10 minutes ago",
      teams: 3,
    },
    {
      id: "INC-002",
      type: "medical",
      severity: "critical",
      location: "45 Avenue Jean Jaurès, Lyon",
      status: "active",
      timestamp: "25 minutes ago",
      teams: 2,
    },
    {
      id: "INC-003",
      type: "water",
      severity: "medium",
      location: "78 Cours Gambetta, Lyon",
      status: "pending",
      timestamp: "1 hour ago",
      teams: 0,
    },
    {
      id: "INC-004",
      type: "fire",
      severity: "low",
      location: "12 Place Bellecour, Lyon",
      status: "resolved",
      timestamp: "2 hours ago",
      teams: 1,
    },
  ];

  const getSeverityColor = (
    severity: string
  ): "error" | "warning" | "info" | "success" => {
    switch (severity) {
      case "critical":
        return "error";
      case "high":
        return "warning";
      case "medium":
        return "info";
      case "low":
        return "success";
      default:
        return "info";
    }
  };

  const getStatusColor = (
    status: string
  ): "error" | "warning" | "success" | "info" => {
    switch (status) {
      case "active":
        return "error";
      case "pending":
        return "warning";
      case "resolved":
        return "success";
      default:
        return "info";
    }
  };

  const getIncidentIcon = (type: string) => {
    switch (type) {
      case "fire":
        return <FireIcon />;
      case "water":
        return <WaterIcon />;
      case "medical":
        return <MedicalIcon />;
      default:
        return <SpeedIcon />;
    }
  };

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      tabValue === 0 ||
      (tabValue === 1 && incident.status === "active") ||
      (tabValue === 2 && incident.status === "pending") ||
      (tabValue === 3 && incident.status === "resolved");

    return matchesSearch && matchesTab;
  });

  const stats = [
    {
      label: "Total Incidents",
      value: incidents.length,
      color: theme.palette.primary.main,
    },
    {
      label: "Actifs",
      value: incidents.filter((i) => i.status === "active").length,
      color: theme.palette.error.main,
    },
    {
      label: "En Attente",
      value: incidents.filter((i) => i.status === "pending").length,
      color: theme.palette.warning.main,
    },
    {
      label: "Résolus Aujourd'hui",
      value: incidents.filter((i) => i.status === "resolved").length,
      color: theme.palette.success.main,
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <BackButton to="/dashboard" tooltip="Retour au Tableau de Bord" color={theme.palette.error.main} />
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 56,
                height: 56,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
              }}
            >
              <IncidentIcon sx={{ fontSize: 32, color: "white" }} />
            </Box>
          </Box>
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 700,
            }}
          >
            Incidents
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Surveiller et gérer les incidents d'urgence
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3}>
          {stats.map((stat, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    {stat.label}
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{ color: stat.color, fontWeight: 700 }}
                  >
                    {stat.value}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Search and Filter */}
        <Card elevation={3}>
          <CardContent>
            <Stack spacing={2}>
              <TextField
                fullWidth
                placeholder="Rechercher par ID, type ou localisation..."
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
                sx={{
                  "& .MuiTab-root.Mui-selected": {
                    color: theme.palette.error.main,
                  },
                  "& .MuiTabs-indicator": {
                    backgroundColor: theme.palette.error.main,
                  },
                }}
              >
                <Tab label={`Tous (${incidents.length})`} />
                <Tab
                  label={`Actifs (${incidents.filter((i) => i.status === "active").length})`}
                />
                <Tab
                  label={`En Attente (${incidents.filter((i) => i.status === "pending").length})`}
                />
                <Tab
                  label={`Résolus (${incidents.filter((i) => i.status === "resolved").length})`}
                />
              </Tabs>
            </Stack>
          </CardContent>
        </Card>

        {/* Incidents Table */}
        <Card elevation={3}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: theme.palette.error.main,
                    "& th": { color: "white", fontWeight: 600 },
                  }}
                >
                  <TableCell>ID</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Sévérité</TableCell>
                  <TableCell>Localisation</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Horodatage</TableCell>
                  <TableCell>Équipes</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredIncidents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Stack spacing={2} alignItems="center">
                        <IncidentIcon sx={{ fontSize: 60, color: "text.secondary" }} />
                        <Typography variant="h6" color="text.secondary">
                          Aucun incident trouvé
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {searchQuery
                            ? "Essayez d'ajuster vos critères de recherche"
                            : "Aucun incident ne correspond au filtre sélectionné"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredIncidents.map((incident) => (
                    <TableRow
                      key={incident.id}
                      sx={{
                        "&:hover": {
                          backgroundColor: theme.palette.action.hover,
                        },
                      }}
                    >
                      <TableCell>{incident.id}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {getIncidentIcon(incident.type)}
                          <Typography sx={{ textTransform: "capitalize" }}>
                            {incident.type}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={incident.severity}
                          color={getSeverityColor(incident.severity)}
                          size="small"
                          sx={{ textTransform: "capitalize" }}
                        />
                      </TableCell>
                      <TableCell>{incident.location}</TableCell>
                      <TableCell>
                        <Chip
                          label={incident.status}
                          color={getStatusColor(incident.status)}
                          size="small"
                          sx={{ textTransform: "capitalize" }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{incident.timestamp}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${incident.teams} ${incident.teams === 1 ? "équipe" : "équipes"}`}
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary">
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
      </Stack>
    </Container>
  );
}
