import {
  Box,
  Card,
  CardContent,
  Container,
  Grid,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useTheme,
  InputAdornment,
} from "@mui/material";
import {
  Business as BarrackIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Map as MapIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { getAllBarracks } from "@/lib/adminApi";
import type { Barracks } from "@/model/database";
import { BackButton } from "@/components/BackButton";
import { usePageTitle } from "@/hooks/use-page-title";

export default function DashboardBarracks() {
  usePageTitle("Casernes");
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [barracks, setBarracks] = useState<Barracks[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBarracks();
  }, []);

  const fetchBarracks = async () => {
    try {
      setLoading(true);
      const data = await getAllBarracks();
      setBarracks(data);
    } catch (error) {
      console.error("Error fetching barracks:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBarracks = barracks.filter((barrack) => {
    return barrack.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const totalCapacity = barracks.reduce(
    (sum, barrack) => sum + (barrack.parkingCapacity || 0),
    0
  );

  const stats = [
    {
      label: "Total casernes",
      value: barracks.length,
      color: theme.palette.primary.main,
    },
    {
      label: "Capacité totale",
      value: totalCapacity,
      color: theme.palette.success.main,
    },
    {
      label: "Capacité moyenne",
      value: barracks.length > 0 ? Math.round(totalCapacity / barracks.length) : 0,
      color: theme.palette.info.main,
    },
    {
      label: "Emplacements",
      value: barracks.filter((b) => b.latitude && b.longitude).length,
      color: theme.palette.warning.main,
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <BackButton to="/dashboard" tooltip="Retour au Tableau de Bord" color={theme.palette.success.main} />
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 56,
                height: 56,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
              }}
            >
              <BarrackIcon sx={{ fontSize: 32, color: "white" }} />
            </Box>
          </Box>
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 700,
            }}
          >
            Casernes
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Gérer les installations des casernes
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

        {/* Search */}
        <Card elevation={3}>
          <CardContent>
            <TextField
              fullWidth
              placeholder="Rechercher par nom..."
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
          </CardContent>
        </Card>

        {/* Barracks Table */}
        <Card elevation={3}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: theme.palette.success.main,
                    "& th": { color: "white", fontWeight: 600 },
                  }}
                >
                  <TableCell>Nom</TableCell>
                  <TableCell>Capacité de stationnement</TableCell>
                  <TableCell>Latitude</TableCell>
                  <TableCell>Longitude</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography>Chargement des casernes...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredBarracks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Stack spacing={2} alignItems="center">
                        <BarrackIcon sx={{ fontSize: 60, color: "text.secondary" }} />
                        <Typography variant="h6" color="text.secondary">
                          Aucune caserne trouvée
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {searchQuery
                            ? "Essayez d'ajuster vos critères de recherche"
                            : "Aucune caserne disponible"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBarracks.map((barrack) => (
                    <TableRow
                      key={barrack.id}
                      sx={{
                        "&:hover": {
                          backgroundColor: theme.palette.action.hover,
                        },
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight={600}>{barrack.name}</Typography>
                      </TableCell>
                      <TableCell>{barrack.parkingCapacity || "N/A"}</TableCell>
                      <TableCell>
                        {barrack.latitude ? barrack.latitude.toFixed(6) : "N/A"}
                      </TableCell>
                      <TableCell>
                        {barrack.longitude ? barrack.longitude.toFixed(6) : "N/A"}
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" color="primary">
                          <EditIcon />
                        </IconButton>
                        {barrack.latitude && barrack.longitude && (
                          <IconButton size="small" color="info">
                            <MapIcon />
                          </IconButton>
                        )}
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
