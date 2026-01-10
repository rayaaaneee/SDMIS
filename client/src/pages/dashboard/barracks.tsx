import { IconButton, TableCell, TableRow, Typography, useTheme } from "@mui/material";
import { Business as BarrackIcon, Visibility as ViewIcon, Map as MapIcon } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBarracks } from "@/lib/adminApi";
import type { Barracks } from "@/model/database";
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
  { label: "Nom", key: "name" },
  { label: "Capacité de stationnement", key: "parkingCapacity" },
  { label: "Latitude", key: "latitude" },
  { label: "Longitude", key: "longitude" },
  { label: "Actions", key: "actions" },
];

export default function DashboardBarracks() {
  usePageTitle("Casernes");
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [barracks, setBarracks] = useState<Barracks[]>([]);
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

  const filteredBarracks = barracks.filter((barrack) =>
    barrack.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCapacity = barracks.reduce(
    (sum, barrack) => sum + (barrack.parkingCapacity || 0),
    0
  );

  const stats: StatItem[] = [
    { label: "Total casernes", value: barracks.length, color: theme.palette.primary.main },
    { label: "Capacité totale", value: totalCapacity, color: theme.palette.success.main },
    { label: "Capacité moyenne", value: barracks.length > 0 ? Math.round(totalCapacity / barracks.length) : 0, color: theme.palette.info.main },
    { label: "Emplacements", value: barracks.filter((b) => b.latitude && b.longitude).length, color: theme.palette.warning.main },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPage();
  };

  return (
    <DashboardPageLayout>
      <DashboardHeader
        title="Casernes"
        subtitle="Gérer les installations des casernes"
        icon={BarrackIcon}
        color={theme.palette.success.main}
      />

      <DashboardStatsGrid stats={stats} />

      <DashboardSearchCard
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Rechercher par nom..."
      />

      <DashboardTable
        columns={columns}
        headerColor={theme.palette.success.main}
        loading={loading}
        loadingMessage="Chargement des casernes..."
        isEmpty={filteredBarracks.length === 0}
        emptyIcon={BarrackIcon}
        emptyTitle="Aucune caserne trouvée"
        emptyMessage={searchQuery ? "Essayez d'ajuster vos critères de recherche" : "Aucune caserne disponible"}
        totalCount={filteredBarracks.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      >
        {paginateData(filteredBarracks).map((barrack) => (
          <TableRow
            key={barrack.id}
            sx={{ "&:hover": { backgroundColor: theme.palette.action.hover } }}
          >
            <TableCell>
              <Typography fontWeight={600}>{barrack.name}</Typography>
            </TableCell>
            <TableCell>{barrack.parkingCapacity || "N/A"}</TableCell>
            <TableCell>{barrack.latitude ? barrack.latitude.toFixed(6) : "N/A"}</TableCell>
            <TableCell>{barrack.longitude ? barrack.longitude.toFixed(6) : "N/A"}</TableCell>
            <TableCell>
              <IconButton 
                size="small" 
                color="primary"
                onClick={() => navigate(`/dashboard/barrack/${barrack.id}`)}
              >
                <ViewIcon />
              </IconButton>
              {barrack.latitude && barrack.longitude && (
                <IconButton 
                  size="small" 
                  color="info"
                  onClick={() => window.open(`https://www.google.com/maps?q=${barrack.latitude},${barrack.longitude}`, '_blank')}
                >
                  <MapIcon />
                </IconButton>
              )}
            </TableCell>
          </TableRow>
        ))}
      </DashboardTable>
    </DashboardPageLayout>
  );
}
