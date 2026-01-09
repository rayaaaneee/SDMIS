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
  DirectionsCar as VehicleIcon,
  Search as SearchIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { getAllVehicles } from "@/lib/adminApi";
import type { Vehicle } from "@/model/database";
import { BackButton } from "@/components/BackButton";
import { usePageTitle } from "@/hooks/use-page-title";

const DashboardVehicles = () => {
  usePageTitle("Véhicules");
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await getAllVehicles();
      setVehicles(data);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAvailabilityColor = (
    availability: string
  ): "success" | "error" | "warning" => {
    switch (availability.toLowerCase()) {
      case "available":
        return "success";
      case "busy":
        return "error";
      case "maintenance":
        return "warning";
      default:
        return "warning";
    }
  };

  const getStatusColor = (
    status: string
  ): "success" | "info" | "warning" | "error" => {
    switch (status.toLowerCase()) {
      case "barrack":
        return "success";
      case "en route":
        return "info";
      case "on site":
        return "warning";
      case "maintenance":
        return "error";
      default:
        return "info";
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.availability.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      tabValue === 0 ||
      (tabValue === 1 && vehicle.availability?.toLowerCase() === "available") ||
      (tabValue === 2 && vehicle.availability?.toLowerCase() === "busy") ||
      (tabValue === 3 && vehicle.availability?.toLowerCase() === "maintenance");

    return matchesSearch && matchesTab;
  });

  const stats = [
    {
      label: "Total Véhicules",
      value: vehicles.length,
      color: theme.palette.primary.main,
    },
    {
      label: "Disponibles",
      value: vehicles.filter((v) => v.availability?.toLowerCase() === "available")
        .length,
      color: theme.palette.success.main,
    },
    {
      label: "Occupés",
      value: vehicles.filter((v) => v.availability?.toLowerCase() === "busy").length,
      color: theme.palette.error.main,
    },
    {
      label: "Maintenance",
      value: vehicles.filter((v) => v.availability?.toLowerCase() === "maintenance")
        .length,
      color: theme.palette.warning.main,
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <BackButton to="/dashboard" tooltip="Retour au Tableau de Bord" color={theme.palette.info.main} />
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 56,
                height: 56,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
              }}
            >
              <VehicleIcon sx={{ fontSize: 32, color: "white" }} />
            </Box>
          </Box>
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 700,
            }}
          >
            Véhicules
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Gérer et surveiller la flotte de véhicules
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
                placeholder="Rechercher par plaque, statut ou disponibilité..."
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
                    color: theme.palette.info.main,
                  },
                  "& .MuiTabs-indicator": {
                    backgroundColor: theme.palette.info.main,
                  },
                }}
              >
                <Tab label={`Tous (${vehicles.length})`} />
                <Tab
                  label={`Disponibles (${vehicles.filter((v) => v.availability?.toLowerCase() === "available").length})`}
                />
                <Tab
                  label={`Occupés (${vehicles.filter((v) => v.availability?.toLowerCase() === "busy").length})`}
                />
                <Tab
                  label={`Maintenance (${vehicles.filter((v) => v.availability?.toLowerCase() === "maintenance").length})`}
                />
              </Tabs>
            </Stack>
          </CardContent>
        </Card>

        {/* Vehicles Table */}
        <Card elevation={3}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: theme.palette.info.main,
                    "& th": { color: "white", fontWeight: 600 },
                  }}
                >
                  <TableCell>Plaque d'immatriculation</TableCell>
                  <TableCell>Disponibilité</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Caserne</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography>Chargement des véhicules...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredVehicles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Stack spacing={2} alignItems="center">
                        <VehicleIcon sx={{ fontSize: 60, color: "text.secondary" }} />
                        <Typography variant="h6" color="text.secondary">
                          Aucun véhicule trouvé
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {searchQuery
                            ? "Essayez d'ajuster vos critères de recherche"
                            : "Aucun véhicule ne correspond au filtre sélectionné"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredVehicles.map((vehicle) => (
                    <TableRow
                      key={vehicle.id}
                      sx={{
                        "&:hover": {
                          backgroundColor: theme.palette.action.hover,
                        },
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight={600}>{vehicle.licensePlate}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={vehicle.availability || "Unknown"}
                          color={getAvailabilityColor(vehicle.availability || "")}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={vehicle.status || "Unknown"}
                          color={getStatusColor(vehicle.status || "")}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{vehicle.barracks?.name || "N/A"}</TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary">
                          <EditIcon />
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

export default DashboardVehicles;