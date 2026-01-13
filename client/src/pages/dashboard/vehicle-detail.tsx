import { useParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { Box, Card, CardContent, Chip, Grid, Paper, Stack, Typography, useTheme, Button, Snackbar, Alert } from "@mui/material";
import {
  DirectionsCar as VehicleIcon,
  Business as BarrackIcon,
  PersonAdd as AssignIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import { getAllVehicles } from "@/lib/adminApi";
import { updateMyVehicle, getMyVehicle, getUserProfile, type UserProfile } from "@/lib/userApi";
import { useAuth } from "@/hooks/use-auth";
import type { Vehicle } from "@/model/database";
import { DetailPageLayout } from "@/components/DetailPageLayout";
import { DetailPageHeader } from "@/components/DetailPageHeader";

const getAvailabilityColor = (availability: string): "success" | "error" | "warning" => {
  switch (availability.toLowerCase()) {
    case "available": return "success";
    case "busy": return "error";
    case "maintenance": return "warning";
    default: return "warning";
  }
};

const getStatusColor = (status: string): "success" | "info" | "warning" | "error" => {
  switch (status.toLowerCase()) {
    case "barrack": return "success";
    case "en route": return "info";
    case "on site": return "warning";
    case "maintenance": return "error";
    default: return "info";
  }
};

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const theme = useTheme();
  const { user, isLoading: authLoading } = useAuth();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [myVehicleId, setMyVehicleId] = useState<number | null>(null);
  const [assignLoading, setAssignLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  usePageTitle(vehicle ? `Véhicule ${vehicle.licensePlate}` : "Véhicule");

  const fetchVehicle = useCallback(async () => {
    try {
      setLoading(true);
      const vehicles = await getAllVehicles();
      const foundVehicle = vehicles.find((v) => v.id === Number(id));

      if (foundVehicle) {
        setVehicle(foundVehicle);
      } else {
        setError("Véhicule non trouvé");
      }
    } catch (err) {
      console.error("Error fetching vehicle:", err);
      setError("Erreur lors du chargement du véhicule");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchVehicle();
    if (!authLoading && user) {
      fetchUserProfile();
      fetchMyVehicle();
    }
  }, [fetchVehicle, authLoading, user]);

  const fetchUserProfile = async () => {
    try {
      const profile = await getUserProfile();
      setUserProfile(profile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchMyVehicle = async () => {
    try {
      const myVehicle = await getMyVehicle();
      setMyVehicleId(myVehicle?.id || null);
    } catch (error) {
      console.error("Error fetching my vehicle:", error);
    }
  };

  const handleAssignVehicle = async () => {
    if (!vehicle) return;
    setAssignLoading(true);
    try {
      const isAssigned = myVehicleId === vehicle.id;
      await updateMyVehicle(isAssigned ? null : vehicle.id);
      setMyVehicleId(isAssigned ? null : vehicle.id);
      setSnackbar({
        open: true,
        message: isAssigned ? 'Vous vous êtes désaffecté du véhicule' : 'Vous vous êtes affecté au véhicule',
        severity: 'success',
      });
    } catch (error) {
      console.error("Error assigning vehicle:", error);
      setSnackbar({
        open: true,
        message: error instanceof Error ? error.message : 'Erreur lors de l\'affectation',
        severity: 'error',
      });
    } finally {
      setAssignLoading(false);
    }
  };

  const isUserAdmin = () => {
    if (!userProfile) return false;
    const upperRoles = userProfile.roles.map(r => r.toUpperCase());
    return upperRoles.includes('ADMIN') || upperRoles.includes('FRONT_ADMIN');
  };

  if (loading) {
    return (
      <DetailPageLayout
        backTo="/dashboard/vehicles"
        backTooltip="Retour aux véhicules"
        backButtonColor={theme.palette.info.main}
        isLoading={true}
      >
        {null}
      </DetailPageLayout>
    );
  }

  if (error || !vehicle) {
    return (
      <DetailPageLayout
        backTo="/dashboard/vehicles"
        backTooltip="Retour aux véhicules"
        backButtonColor={theme.palette.info.main}
        error={error || "Véhicule non trouvé"}
        notFoundMessage={`Le véhicule avec l'ID "${id}" n'existe pas.`}
        notFoundIcon={<VehicleIcon sx={{ fontSize: 80, color: "text.disabled", mb: 2 }} />}
      >
        {null}
      </DetailPageLayout>
    );
  }

  return (
    <DetailPageLayout
      backTo="/dashboard/vehicles"
      backTooltip="Retour aux véhicules"
      backButtonColor={theme.palette.info.main}
    >
      <DetailPageHeader
        icon={<VehicleIcon sx={{ fontSize: 32 }} />}
        title={vehicle.licensePlate}
        subtitle="Détails du véhicule"
        color={theme.palette.info.main}
        actions={
          !authLoading && user && !isUserAdmin() ? (
            <Button
              variant={myVehicleId === vehicle.id ? "contained" : "outlined"}
              color={myVehicleId === vehicle.id ? "success" : "primary"}
              startIcon={<AssignIcon />}
              onClick={handleAssignVehicle}
              disabled={assignLoading}
              size="large"
            >
              {myVehicleId === vehicle.id ? "Affecté à ce véhicule" : "S'affecter à ce véhicule"}
            </Button>
          ) : undefined
        }
      />

      {/* Status Cards */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                  Disponibilité
                </Typography>
                <Chip
                  label={vehicle.availability}
                  color={getAvailabilityColor(vehicle.availability)}
                  size="medium"
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                  Statut
                </Typography>
                <Chip
                  label={vehicle.status}
                  color={getStatusColor(vehicle.status)}
                  size="medium"
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <BarrackIcon sx={{ fontSize: 40, color: theme.palette.success.main }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Caserne
                  </Typography>
                  <Typography variant="h6">
                    {vehicle.barracks?.name || "Non assigné"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Location Information */}
      {(vehicle.latitude !== null && vehicle.latitude !== undefined &&
        vehicle.longitude !== null && vehicle.longitude !== undefined) && (
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Position GPS
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Stack spacing={1}>
                      <Typography variant="caption" color="text.secondary">
                        Latitude
                      </Typography>
                      <Typography variant="body1">{vehicle.latitude.toFixed(6)}</Typography>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Stack spacing={1}>
                      <Typography variant="caption" color="text.secondary">
                        Longitude
                      </Typography>
                      <Typography variant="body1">{vehicle.longitude.toFixed(6)}</Typography>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </DetailPageLayout>
  );
}
