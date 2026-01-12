import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { Box, Card, CardContent, Chip, Container, Grid, Paper, Stack, Typography, useTheme, Skeleton, Alert } from "@mui/material";
import {
  Warning as IncidentIcon,
  Place as LocationIcon,
  Schedule as TimeIcon,
  LocalFireDepartment as FireIcon,
  Water as WaterIcon,
  MedicalServices as MedicalIcon,
  Speed as SpeedIcon,
  People as TeamIcon,
  Category as CategoryIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import { BackButton } from "@/components/BackButton";
import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";

interface ApiIncident {
  id: number;
  type?: string;
  typeIncident?: {
    id: number;
    nom: string;
    categorie?: string;
  };
  latitude?: number;
  longitude?: number;
  severity?: number;
  status?: string;
}

const getSeverityLabel = (severity: number): string => {
  if (severity >= 5) return "Critique";
  if (severity >= 4) return "Élevée";
  if (severity >= 3) return "Moyenne";
  if (severity >= 2) return "Faible";
  return "Mineure";
};

const getSeverityColor = (severity: number): "error" | "warning" | "info" | "success" => {
  if (severity >= 4) return "error";
  if (severity >= 3) return "warning";
  if (severity >= 2) return "info";
  return "success";
};

const getStatusLabel = (status: string): string => {
  const statusMap: Record<string, string> = {
    'EN_COURS': 'En cours',
    'ACTIVE': 'Actif',
    'CLOTURE': 'Clôturé',
    'CLOSED': 'Clôturé',
    'PENDING': 'En attente',
  };
  return statusMap[status] || status;
};

const getStatusColor = (status: string): "error" | "warning" | "success" | "info" => {
  switch (status) {
    case "EN_COURS":
    case "ACTIVE": return "error";
    case "PENDING": return "warning";
    case "CLOTURE":
    case "CLOSED": return "success";
    default: return "info";
  }
};

const getIncidentIcon = (type: string) => {
  const lowerType = type?.toLowerCase() || '';
  if (lowerType.includes("feu") || lowerType.includes("incendie") || lowerType.includes("fire")) {
    return <FireIcon sx={{ fontSize: 40 }} />;
  }
  if (lowerType.includes("eau") || lowerType.includes("inondation") || lowerType.includes("water")) {
    return <WaterIcon sx={{ fontSize: 40 }} />;
  }
  if (lowerType.includes("médic") || lowerType.includes("secours") || lowerType.includes("medical")) {
    return <MedicalIcon sx={{ fontSize: 40 }} />;
  }
  return <SpeedIcon sx={{ fontSize: 40 }} />;
};

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const theme = useTheme();
  const [incident, setIncident] = useState<ApiIncident | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  usePageTitle(incident ? `Incident #${incident.id}` : "Incident");

  useEffect(() => {
    const fetchIncident = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetchWithAuth(getApiUrl(`/api/incidents/${id}`));
        
        if (!response.ok) {
          if (response.status === 404) {
            setError("Incident non trouvé");
          } else {
            setError(`Erreur ${response.status}: ${response.statusText}`);
          }
          return;
        }
        
        const data = await response.json();
        setIncident(data);
      } catch (err) {
        console.error('Failed to fetch incident:', err);
        setError("Erreur lors du chargement de l'incident");
      } finally {
        setLoading(false);
      }
    };

    fetchIncident();
  }, [id]);

  const incidentType = incident?.typeIncident?.nom || incident?.type || 'Incident';
  const incidentCategory = incident?.typeIncident?.categorie;

  if (loading) {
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
          <Stack spacing={3}>
            <Skeleton variant="rectangular" height={80} sx={{ borderRadius: 2 }} />
            <Grid container spacing={3}>
              {[1, 2, 3, 4].map(i => (
                <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
                  <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
                </Grid>
              ))}
            </Grid>
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          </Stack>
        </Container>
      </>
    );
  }

  if (error || !incident) {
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
              {error || "Incident non trouvé"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              L'incident avec l'ID "{id}" n'existe pas ou n'est pas accessible.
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
                Incident #{incident.id}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                {incidentType}
              </Typography>
            </Box>
          </Box>

          {/* Status Cards */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    {getIncidentIcon(incidentType)}
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Type
                      </Typography>
                      <Typography variant="h6" sx={{ textTransform: "capitalize" }}>
                        {incidentType}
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
                      Gravité
                    </Typography>
                    <Chip
                      label={`${getSeverityLabel(incident.severity || 1)} (${incident.severity || 1}/5)`}
                      color={getSeverityColor(incident.severity || 1)}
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
                      label={getStatusLabel(incident.status || 'UNKNOWN')}
                      color={getStatusColor(incident.status || 'UNKNOWN')}
                      size="medium"
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {incidentCategory && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ height: "100%" }}>
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <CategoryIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Catégorie
                        </Typography>
                        <Typography variant="h6">{incidentCategory}</Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          {/* Details */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Informations détaillées
              </Typography>
              <Stack spacing={2}>
                {(incident.latitude && incident.longitude) && (
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <LocationIcon sx={{ color: "text.secondary", mt: 0.5 }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Coordonnées GPS
                      </Typography>
                      <Typography variant="body1">
                        {incident.latitude.toFixed(6)}, {incident.longitude.toFixed(6)}
                      </Typography>
                    </Box>
                  </Box>
                )}

                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                  <TimeIcon sx={{ color: "text.secondary", mt: 0.5 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Identifiant
                    </Typography>
                    <Typography variant="body1">#{incident.id}</Typography>
                  </Box>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </>
  );
}
