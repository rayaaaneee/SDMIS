import { useParams } from "react-router-dom";
import { Box, Card, CardContent, Chip, Container, Grid, Paper, Stack, Typography, useTheme } from "@mui/material";
import {
  Warning as IncidentIcon,
  Place as LocationIcon,
  Schedule as TimeIcon,
  LocalFireDepartment as FireIcon,
  Water as WaterIcon,
  MedicalServices as MedicalIcon,
  Speed as SpeedIcon,
  People as TeamIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import { BackButton } from "@/components/BackButton";

interface Incident {
  id: string;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  location: string;
  status: "active" | "pending" | "resolved";
  timestamp: string;
  teams: number;
  description?: string;
  coordinates?: { lat: number; lng: number };
}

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
    description: "Feu d'appartement au 3ème étage. Évacuation en cours.",
    coordinates: { lat: 45.7640, lng: 4.8357 },
  },
  {
    id: "INC-002",
    type: "medical",
    severity: "critical",
    location: "45 Avenue Jean Jaurès, Lyon",
    status: "active",
    timestamp: "25 minutes ago",
    teams: 2,
    description: "Urgence médicale - patient inconscient.",
    coordinates: { lat: 45.7578, lng: 4.8320 },
  },
  {
    id: "INC-003",
    type: "water",
    severity: "medium",
    location: "78 Cours Gambetta, Lyon",
    status: "pending",
    timestamp: "1 hour ago",
    teams: 0,
    description: "Fuite d'eau importante dans le sous-sol.",
    coordinates: { lat: 45.7690, lng: 4.8400 },
  },
  {
    id: "INC-004",
    type: "fire",
    severity: "low",
    location: "12 Place Bellecour, Lyon",
    status: "resolved",
    timestamp: "2 hours ago",
    teams: 1,
    description: "Feu de poubelle - éteint rapidement.",
    coordinates: { lat: 45.7578, lng: 4.8320 },
  },
];

const getSeverityColor = (severity: string): "error" | "warning" | "info" | "success" => {
  switch (severity) {
    case "critical": return "error";
    case "high": return "warning";
    case "medium": return "info";
    case "low": return "success";
    default: return "info";
  }
};

const getStatusColor = (status: string): "error" | "warning" | "success" | "info" => {
  switch (status) {
    case "active": return "error";
    case "pending": return "warning";
    case "resolved": return "success";
    default: return "info";
  }
};

const getIncidentIcon = (type: string) => {
  switch (type) {
    case "fire": return <FireIcon sx={{ fontSize: 40 }} />;
    case "water": return <WaterIcon sx={{ fontSize: 40 }} />;
    case "medical": return <MedicalIcon sx={{ fontSize: 40 }} />;
    default: return <SpeedIcon sx={{ fontSize: 40 }} />;
  }
};

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const theme = useTheme();
  
  // Find incident by ID
  const incident = incidents.find((inc) => inc.id === id);
  
  usePageTitle(incident ? `Incident ${incident.id}` : "Incident");

  if (!incident) {
    return (
      <>
        <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
          <BackButton 
            to="/dashboard/incidents" 
            tooltip="Retour aux incidents" 
            color={theme.palette.error.main}
          />
        </Box>
        
        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ textAlign: "center", mt: 4 }}>
          <IncidentIcon sx={{ fontSize: 80, color: "text.disabled", mb: 2 }} />
          <Typography variant="h5" color="text.secondary">
            Incident non trouvé
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            L'incident avec l'ID "{id}" n'existe pas.
          </Typography>
        </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
        <BackButton 
          to="/dashboard/incidents" 
          tooltip="Retour aux incidents" 
          color={theme.palette.error.main}
        />
      </Box>
      
      <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 }, position: "relative" }}>
        <Stack spacing={3}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              boxShadow: 3,
            }}
          >
            <IncidentIcon sx={{ fontSize: 32 }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
                background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {incident.id}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Détails de l'incident
            </Typography>
          </Box>
        </Box>

        {/* Status Cards */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  {getIncidentIcon(incident.type)}
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Type
                    </Typography>
                    <Typography variant="h6" sx={{ textTransform: "capitalize" }}>
                      {incident.type}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Stack spacing={1}>
                  <Typography variant="caption" color="text.secondary">
                    Sévérité
                  </Typography>
                  <Chip
                    label={incident.severity.toUpperCase()}
                    color={getSeverityColor(incident.severity)}
                    size="medium"
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Stack spacing={1}>
                  <Typography variant="caption" color="text.secondary">
                    Statut
                  </Typography>
                  <Chip
                    label={incident.status.toUpperCase()}
                    color={getStatusColor(incident.status)}
                    size="medium"
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <TeamIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Équipes
                    </Typography>
                    <Typography variant="h6">{incident.teams}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Details */}
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Informations détaillées
            </Typography>
            <Stack spacing={2}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <LocationIcon sx={{ color: "text.secondary", mt: 0.5 }} />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Localisation
                  </Typography>
                  <Typography variant="body1">{incident.location}</Typography>
                  {incident.coordinates && (
                    <Typography variant="caption" color="text.secondary">
                      {incident.coordinates.lat.toFixed(4)}, {incident.coordinates.lng.toFixed(4)}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                <TimeIcon sx={{ color: "text.secondary", mt: 0.5 }} />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Horodatage
                  </Typography>
                  <Typography variant="body1">{incident.timestamp}</Typography>
                </Box>
              </Box>

              {incident.description && (
                <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Description
                  </Typography>
                  <Typography variant="body1">{incident.description}</Typography>
                </Paper>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
      </Container>
    </>
  );
}
