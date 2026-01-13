import { useParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { Avatar, Box, Card, CardContent, Chip, Container, Grid, Paper, Stack, Typography, useTheme, CircularProgress } from "@mui/material";
import {
  Group as FirefighterIcon,
  Person as PersonIcon,
  Business as BarrackIcon,
  Badge as BadgeIcon,
  AlternateEmail as UsernameIcon,
  Security as RoleIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import { getAllFirefighters, getFirefighterProfilePictureBlobUrl } from "@/lib/adminApi";
import type { Firefighter } from "@/model/database";
import { BackButton } from "@/components/BackButton";

export default function FirefighterDetail() {
  const { id } = useParams<{ id: string }>();
  const theme = useTheme();
  const [firefighter, setFirefighter] = useState<Firefighter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  usePageTitle(firefighter ? `${firefighter.firstName} ${firefighter.surname}` : "Pompier");

  const fetchFirefighter = useCallback(async () => {
    try {
      setLoading(true);
      const firefighters = await getAllFirefighters();
      const foundFirefighter = firefighters.find((f) => f.id === Number(id));

      if (foundFirefighter) {
        setFirefighter(foundFirefighter);
        
        // Load profile picture if username exists
        if (foundFirefighter.username) {
          try {
            const pictureUrl = await getFirefighterProfilePictureBlobUrl(foundFirefighter.username);
            setProfilePicture(pictureUrl);
          } catch {
            setProfilePicture(null);
          }
        }
      } else {
        setError("Pompier non trouvé");
      }
    } catch (err) {
      console.error("Error fetching firefighter:", err);
      setError("Erreur lors du chargement du pompier");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const getRoleColor = (role: string | undefined) => {
    switch (role) {
      case 'ADMIN': return 'error';
      case 'OFFICER': return 'warning';
      default: return 'default';
    }
  };

  const getRoleLabel = (role: string | undefined) => {
    switch (role) {
      case 'ADMIN': return 'Administrateur';
      case 'OFFICER': return 'Officier';
      default: return 'Pompier';
    }
  };

  useEffect(() => {
    fetchFirefighter();
  }, [fetchFirefighter]);

  if (loading) {
    return (
      <>
        <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
          <BackButton
            to="/dashboard/firefighters"
            tooltip="Retour aux pompiers"
            color={theme.palette.warning.main}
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

  if (error || !firefighter) {
    return (
      <>
        <Box sx={{ position: "fixed", top: 16, left: { xs: 16, sm: 80, md: 280 }, zIndex: 1200 }}>
          <BackButton
            to="/dashboard/firefighters"
            tooltip="Retour aux pompiers"
            color={theme.palette.warning.main}
          />
        </Box>

        <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
          <Box sx={{ textAlign: "center", mt: 4 }}>
            <FirefighterIcon sx={{ fontSize: 80, color: "text.disabled", mb: 2 }} />
            <Typography variant="h5" color="text.secondary">
              {error || "Pompier non trouvé"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Le pompier avec l'ID "{id}" n'existe pas.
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
          to="/dashboard/firefighters"
          tooltip="Retour aux pompiers"
          color={theme.palette.warning.main}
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
            <Avatar
              src={profilePicture ?? undefined}
              sx={{
                width: 80,
                height: 80,
                border: `3px solid ${theme.palette.warning.main}`,
                boxShadow: 3,
              }}
            >
              {!profilePicture && <PersonIcon sx={{ fontSize: 40 }} />}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
                    background: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {firefighter.firstName} {firefighter.surname}
                </Typography>
                <Chip
                  icon={<BadgeIcon />}
                  label={getRoleLabel(firefighter.role)}
                  color={getRoleColor(firefighter.role)}
                  variant="outlined"
                />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                {firefighter.username && (
                  <Typography variant="h6" color="text.secondary">
                    @{firefighter.username}
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                  • ID #{firefighter.id}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Info Cards */}
          <Grid container spacing={3}>
            {/* Username Card */}
            {firefighter.username && (
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ height: "100%" }}>
                  <CardContent>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <UsernameIcon sx={{ fontSize: 40, color: theme.palette.secondary.main }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Nom d'utilisateur
                        </Typography>
                        <Typography variant="h6">
                          @{firefighter.username}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Role Card */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <RoleIcon sx={{ fontSize: 40, color: getRoleColor(firefighter.role) === 'error' ? theme.palette.error.main : getRoleColor(firefighter.role) === 'warning' ? theme.palette.warning.main : theme.palette.grey[500] }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Rôle
                      </Typography>
                      <Typography variant="h6">
                        {getRoleLabel(firefighter.role)}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: firefighter.username ? 3 : 4 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <PersonIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Prénom
                      </Typography>
                      <Typography variant="h6">
                        {firefighter.firstName || "Non défini"}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: firefighter.username ? 3 : 4 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <PersonIcon sx={{ fontSize: 40, color: theme.palette.info.main }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Nom
                      </Typography>
                      <Typography variant="h6">
                        {firefighter.surname || "Non défini"}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: firefighter.username ? 3 : 4 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <BarrackIcon sx={{ fontSize: 40, color: theme.palette.success.main }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Caserne assignée
                      </Typography>
                      <Typography variant="h6">
                        {firefighter.barracks?.name || "Non assigné"}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Personal Information */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                Informations personnelles
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <BadgeIcon sx={{ color: "text.secondary" }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          ID
                        </Typography>
                        <Typography variant="body1">{firefighter.id}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <PersonIcon sx={{ color: "text.secondary" }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Nom complet
                        </Typography>
                        <Typography variant="body1">
                          {`${firefighter.firstName || ""} ${firefighter.surname || ""}`.trim() || "Non défini"}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Assignment Details */}
          {firefighter.barracks && (
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Affectation
                </Typography>
                <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <BarrackIcon sx={{ color: "success.main", fontSize: 40 }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Caserne
                      </Typography>
                      <Typography variant="h6">{firefighter.barracks.name}</Typography>
                      {firefighter.barracks.parkingCapacity && (
                        <Typography variant="caption" color="text.secondary">
                          Capacité: {firefighter.barracks.parkingCapacity} places
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </Paper>
              </CardContent>
            </Card>
          )}
        </Stack>
      </Container>
    </>
  );
}
