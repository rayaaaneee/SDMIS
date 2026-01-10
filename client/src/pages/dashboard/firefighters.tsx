import { IconButton, TableCell, TableRow, Typography, useTheme } from "@mui/material";
import { Group as FirefighterIcon, Visibility as ViewIcon } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllFirefighters } from "@/lib/adminApi";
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
  { label: "ID", key: "id" },
  { label: "Prénom", key: "firstName" },
  { label: "Nom", key: "surname" },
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
    } catch (error) {
      console.error("Error fetching firefighters:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFirefighters = firefighters.filter((firefighter) =>
    firefighter.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    firefighter.surname?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats: StatItem[] = [
    { label: "Total Pompiers", value: firefighters.length, color: theme.palette.warning.main },
    { label: "Avec Caserne", value: firefighters.filter((f) => f.barracks).length, color: theme.palette.success.main },
    { label: "Prénom Défini", value: firefighters.filter((f) => f.firstName).length, color: theme.palette.info.main },
    { label: "Nom Défini", value: firefighters.filter((f) => f.surname).length, color: theme.palette.primary.main },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPage();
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
        searchPlaceholder="Rechercher par prénom ou nom..."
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
              <Typography fontWeight={600}>{firefighter.id}</Typography>
            </TableCell>
            <TableCell>{firefighter.firstName || "N/A"}</TableCell>
            <TableCell>{firefighter.surname || "N/A"}</TableCell>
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
