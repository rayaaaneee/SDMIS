import { useParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { Box, Card, CardContent, Container, Grid, Paper, Stack, Typography, useTheme, CircularProgress } from "@mui/material";
import {
  Business as BarrackIcon,
  Place as LocationIcon,
  LocalParking as ParkingIcon,
  Map as MapIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import { getAllBarracks } from "@/lib/adminApi";
import type { Barracks } from "@/model/database";
import { BackButton } from "@/components/BackButton";

export default function BarrackDetail() {
  const { id } = useParams<{ id: string }>();
  const theme = useTheme();
  const [barrack, setBarrack] = useState<Barracks | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageTitle(barrack ? `Caserne ${barrack.name}` : "Caserne");

  const fetchBarrack = useCallback(async () => {
    try {
      setLoading(true);
      const barracks = await getAllBarracks();
      const foundBarrack = barracks.find((b) => b.id === Number(id));

      if (foundBarrack) {
        setBarrack(foundBarrack);
      } else {
        setError("Caserne non trouvée");
      }
    } catch (err) {
      console.error("Error fetching barrack:", err);
      setError("Erreur lors du chargement de la caserne");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBarrack();
  }, [fetchBarrack]);

  if (loading) {
    return (
      <>
        <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
          <BackButton
            to="/dashboard/barracks"
            tooltip="Retour aux casernes"
            color={theme.palette.success.main}
          />
        </Box>

        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
            <CircularProgress />
          </Box>
        </Container>
      </>
    );
  }

  if (error || !barrack) {
    return (
      <>
        <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
          <BackButton
            to="/dashboard/barracks"
            tooltip="Retour aux casernes"
            color={theme.palette.success.main}
          />
        </Box>

        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ textAlign: "center", mt: 4 }}>
            <BarrackIcon sx={{ fontSize: 80, color: "text.disabled", mb: 2 }} />
            <Typography variant="h5" color="text.secondary">
              {error || "Caserne non trouvée"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              La caserne avec l'ID "{id}" n'existe pas.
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
          to="/dashboard/barracks"
          tooltip="Retour aux casernes"
          color={theme.palette.success.main}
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
                background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                boxShadow: 3,
              }}
            >
              <BarrackIcon sx={{ fontSize: 32 }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
                  background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {barrack.name}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Détails de la caserne
              </Typography>
            </Box>
          </Box>

          {/* Info Cards */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <ParkingIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Capacité de stationnement
                      </Typography>
                      <Typography variant="h6">
                        {barrack.parkingCapacity || 0} places
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <LocationIcon sx={{ fontSize: 40, color: theme.palette.info.main }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Latitude
                      </Typography>
                      <Typography variant="body1">
                        {barrack.latitude ? barrack.latitude.toFixed(6) : "Non défini"}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <LocationIcon sx={{ fontSize: 40, color: theme.palette.warning.main }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Longitude
                      </Typography>
                      <Typography variant="body1">
                        {barrack.longitude ? barrack.longitude.toFixed(6) : "Non défini"}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Location Details */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Informations de localisation
              </Typography>
              <Stack spacing={2}>
                <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <MapIcon sx={{ color: "text.secondary" }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Coordonnées GPS
                      </Typography>
                      {barrack.latitude && barrack.longitude ? (
                        <Typography variant="body1">
                          {barrack.latitude.toFixed(6)}, {barrack.longitude.toFixed(6)}
                        </Typography>
                      ) : (
                        <Typography variant="body1" color="text.secondary">
                          Coordonnées non définies
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </Paper>

                {barrack.latitude && barrack.longitude && (
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Lien Google Maps
                    </Typography>
                    <Typography
                      variant="body1"
                      component="a"
                      href={`https://www.google.com/maps?q=${barrack.latitude},${barrack.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        color: "primary.main",
                        textDecoration: "none",
                        "&:hover": {
                          textDecoration: "underline",
                        },
                      }}
                    >
                      Voir sur Google Maps →
                    </Typography>
                  </Paper>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Additional Info */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Informations générales
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Typography variant="caption" color="text.secondary">
                      ID de la caserne
                    </Typography>
                    <Typography variant="body1">{barrack.id}</Typography>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Typography variant="caption" color="text.secondary">
                      Nom complet
                    </Typography>
                    <Typography variant="body1">{barrack.name}</Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </>
  );
}
