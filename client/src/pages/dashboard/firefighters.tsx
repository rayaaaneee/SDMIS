import { Avatar, Chip, IconButton, TableCell, TableRow, Typography, useTheme, Box } from "@mui/material";
import { Group as FirefighterIcon, Visibility as ViewIcon, Person as PersonIcon, Badge as BadgeIcon } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllFirefighters, getFirefighterProfilePictureBlobUrl } from "@/lib/adminApi";
import type { Firefighter } from "@/model/database";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePagination } from "@/hooks/use-pagination";
import {
  DashboardPageLayout,
  DashboardHeader,
  DashboardStatsGrid,
  DashboardSearchCard,
  DashboardTable,
  type StatItem,
  type TableColumn,
} from "@/components/dashboard";

const columns: TableColumn[] = [
  { label: "Pompier", key: "firefighter" },
  { label: "Rôle", key: "role" },
  { label: "Caserne", key: "barracks" },
  { label: "Actions", key: "actions" },
];

export default function DashboardFirefighters() {
  usePageTitle("Pompiers");
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [firefighters, setFirefighters] = useState<Firefighter[]>([]);
  const [loading, setLoading] = useState(true);
  const [firefighterPictures, setFirefighterPictures] = useState<Record<string, string | null>>({});

  const {
    page,
    rowsPerPage,
    handleChangePage,
    handleChangeRowsPerPage,
    resetPage,
    paginateData,
  } = usePagination(10);

  useEffect(() => {
    fetchFirefighters();
  }, []);

  const fetchFirefighters = async () => {
    try {
      setLoading(true);
      const data = await getAllFirefighters();
      setFirefighters(data);
      
      // Load profile pictures for firefighters with usernames
      const picturePromises = data
        .filter(ff => ff.username)
        .map(async (ff) => {
          try {
            const url = await getFirefighterProfilePictureBlobUrl(ff.username!);
            return { username: ff.username!, url };
          } catch {
            return { username: ff.username!, url: null };
          }
        });
      
      const pictureResults = await Promise.all(picturePromises);
      const picturesMap: Record<string, string | null> = {};
      pictureResults.forEach(({ username, url }) => {
        picturesMap[username] = url;
      });
      setFirefighterPictures(picturesMap);
    } catch (error) {
      console.error("Error fetching firefighters:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFirefighters = firefighters.filter((firefighter) =>
    firefighter.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    firefighter.surname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    firefighter.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats: StatItem[] = [
    { label: "Total Pompiers", value: firefighters.length, color: theme.palette.warning.main },
    { label: "Officiers", value: firefighters.filter((f) => f.role === 'OFFICER').length, color: theme.palette.info.main },
    { label: "Administrateurs", value: firefighters.filter((f) => f.role === 'ADMIN').length, color: theme.palette.error.main },
    { label: "Avec Caserne", value: firefighters.filter((f) => f.barracks).length, color: theme.palette.success.main },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPage();
  };

  const getRoleColor = (role: string | undefined) => {
    switch (role) {
      case 'ADMIN': return 'error';
      case 'OFFICER': return 'warning';
      default: return 'default';
    }
  };

  const getRoleLabel = (role: string | undefined) => {
    switch (role) {
      case 'ADMIN': return 'Admin';
      case 'OFFICER': return 'Officier';
      default: return 'Pompier';
    }
  };

  return (
    <DashboardPageLayout>
      <DashboardHeader
        title="Pompiers"
        subtitle="Gérer le personnel de pompiers"
        icon={FirefighterIcon}
        color={theme.palette.warning.main}
      />

      <DashboardStatsGrid stats={stats} />

      <DashboardSearchCard
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Rechercher par prénom, nom ou username..."
      />

      <DashboardTable
        columns={columns}
        headerColor={theme.palette.warning.main}
        loading={loading}
        loadingMessage="Chargement des pompiers..."
        isEmpty={filteredFirefighters.length === 0}
        emptyIcon={FirefighterIcon}
        emptyTitle="Aucun pompier trouvé"
        emptyMessage={searchQuery ? "Essayez d'ajuster vos critères de recherche" : "Aucun pompier ne correspond au filtre sélectionné"}
        totalCount={filteredFirefighters.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      >
        {paginateData(filteredFirefighters).map((firefighter) => (
          <TableRow
            key={firefighter.id}
            sx={{ "&:hover": { backgroundColor: theme.palette.action.hover } }}
          >
            <TableCell>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  src={firefighter.username ? (firefighterPictures[firefighter.username] ?? undefined) : undefined}
                  sx={{ width: 40, height: 40 }}
                >
                  {!firefighterPictures[firefighter.username || ''] && <PersonIcon />}
                </Avatar>
                <Box>
                  <Typography fontWeight={600}>
                    {firefighter.firstName || "N/A"} {firefighter.surname || ""}
                  </Typography>
                  {firefighter.username && (
                    <Typography variant="body2" color="text.secondary">
                      @{firefighter.username}
                    </Typography>
                  )}
                </Box>
              </Box>
            </TableCell>
            <TableCell>
              <Chip
                icon={<BadgeIcon />}
                label={getRoleLabel(firefighter.role)}
                size="small"
                color={getRoleColor(firefighter.role)}
                variant="outlined"
              />
            </TableCell>
            <TableCell>{firefighter.barracks?.name || "N/A"}</TableCell>
            <TableCell>
              <IconButton 
                size="small" 
                color="primary"
                onClick={() => navigate(`/dashboard/firefighter/${firefighter.id}`)}
              >
                <ViewIcon />
              </IconButton>
            </TableCell>
          </TableRow>
        ))}
      </DashboardTable>
    </DashboardPageLayout>
  );
}
