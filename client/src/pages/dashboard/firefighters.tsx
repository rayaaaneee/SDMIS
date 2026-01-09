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
  Group as FirefighterIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  LocalFireDepartment as FireIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { getAllFirefighters } from "@/lib/adminApi";
import { BackButton } from "@/components/BackButton";
import type { Firefighter } from "@/model/database";
import { usePageTitle } from "@/hooks/use-page-title";

export default function DashboardFirefighters() {
  usePageTitle("Pompiers");
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [firefighters, setFirefighters] = useState<Firefighter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFirefighters();
  }, []);

  const fetchFirefighters = async () => {
    try {
      setLoading(true);
      const data = await getAllFirefighters();
      setFirefighters(data);
    } catch (error) {
      console.error("Error fetching firefighters:", error);
    } finally {
      setLoading(false);
    }
  };


  const filteredFirefighters = firefighters.filter((firefighter) => {
    const matchesSearch =
      firefighter.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      firefighter.surname?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  const stats = [
    {
      title: "Total Pompiers",
      value: firefighters.length,
      color: theme.palette.warning.main,
    },
    {
      title: "Avec Caserne",
      value: firefighters.filter((f) => f.barracks).length,
      color: theme.palette.success.main,
    },
    {
      title: "Prénom Défini",
      value: firefighters.filter((f) => f.firstName).length,
      color: theme.palette.info.main,
    },
    {
      title: "Nom Défini",
      value: firefighters.filter((f) => f.surname).length,
      color: theme.palette.primary.main,
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <BackButton to="/dashboard" tooltip="Retour au Tableau de Bord" color={theme.palette.warning.main} />
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 56,
                height: 56,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
              }}
            >
              <FirefighterIcon sx={{ fontSize: 32, color: "white" }} />
            </Box>
          </Box>
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 700,
            }}
          >
            Pompiers
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Gérer le personnel de pompiers
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3}>
          {stats.map((stat, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    {stat.title}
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
                placeholder="Rechercher par prénom ou nom..."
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
            </Stack>
          </CardContent>
        </Card>

        {/* Firefighters Table */}
        <Card elevation={3}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: theme.palette.warning.main,
                    "& th": { color: "white", fontWeight: 600 },
                  }}
                >
                  <TableCell>ID</TableCell>
                  <TableCell>Prénom</TableCell>
                  <TableCell>Nom</TableCell>
                  <TableCell>Caserne</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography>Chargement des pompiers...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredFirefighters.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Stack spacing={2} alignItems="center">
                        <FirefighterIcon
                          sx={{ fontSize: 60, color: "text.secondary" }}
                        />
                        <Typography variant="h6" color="text.secondary">
                          Aucun pompier trouvé
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {searchQuery
                            ? "Essayez d'ajuster vos critères de recherche"
                            : "Aucun pompier ne correspond au filtre sélectionné"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFirefighters.map((firefighter) => (
                    <TableRow
                      key={firefighter.id}
                      sx={{
                        "&:hover": {
                          backgroundColor: theme.palette.action.hover,
                        },
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight={600}>
                          {firefighter.id}
                        </Typography>
                      </TableCell>
                      <TableCell>{firefighter.firstName || "N/A"}</TableCell>
                      <TableCell>{firefighter.surname || "N/A"}</TableCell>
                      <TableCell>{firefighter.barracks?.name || "N/A"}</TableCell>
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
