import { Chip, IconButton, TableCell, TableRow, Typography, useTheme } from "@mui/material";
import { DirectionsCar as VehicleIcon, Visibility as ViewIcon } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllVehicles } from "@/lib/adminApi";
import type { Vehicle } from "@/model/database";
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
  type TabItem,
} from "@/components/dashboard";

const columns: TableColumn[] = [
  { label: "Plaque d'immatriculation", key: "licensePlate" },
  { label: "Disponibilité", key: "availability" },
  { label: "Statut", key: "status" },
  { label: "Caserne", key: "barracks" },
  { label: "Actions", key: "actions" },
];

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

export default function DashboardVehicles() {
  usePageTitle("Véhicules");
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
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
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await getAllVehicles();
      setVehicles(data);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.availability.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      tabValue === 0 ||
      (tabValue === 1 && vehicle.availability?.toLowerCase() === "available") ||
      (tabValue === 2 && vehicle.availability?.toLowerCase() === "busy") ||
      (tabValue === 3 && vehicle.availability?.toLowerCase() === "maintenance");

    return matchesSearch && matchesTab;
  });

  const availableCount = vehicles.filter((v) => v.availability?.toLowerCase() === "available").length;
  const busyCount = vehicles.filter((v) => v.availability?.toLowerCase() === "busy").length;
  const maintenanceCount = vehicles.filter((v) => v.availability?.toLowerCase() === "maintenance").length;

  const stats: StatItem[] = [
    { label: "Total Véhicules", value: vehicles.length, color: theme.palette.primary.main },
    { label: "Disponibles", value: availableCount, color: theme.palette.success.main },
    { label: "Occupés", value: busyCount, color: theme.palette.error.main },
    { label: "Maintenance", value: maintenanceCount, color: theme.palette.warning.main },
  ];

  const tabs: TabItem[] = [
    { label: "Tous", count: vehicles.length },
    { label: "Disponibles", count: availableCount },
    { label: "Occupés", count: busyCount },
    { label: "Maintenance", count: maintenanceCount },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPage();
  };

  const handleTabChange = (value: number) => {
    setTabValue(value);
    resetPage();
  };

  return (
    <DashboardPageLayout>
      <DashboardHeader
        title="Véhicules"
        subtitle="Gérer et surveiller la flotte de véhicules"
        icon={VehicleIcon}
        color={theme.palette.info.main}
      />

      <DashboardStatsGrid stats={stats} />

      <DashboardSearchCard
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Rechercher par plaque, statut ou disponibilité..."
        tabs={tabs}
        tabValue={tabValue}
        onTabChange={handleTabChange}
        tabColor={theme.palette.info.main}
      />

      <DashboardTable
        columns={columns}
        headerColor={theme.palette.info.main}
        loading={loading}
        loadingMessage="Chargement des véhicules..."
        isEmpty={filteredVehicles.length === 0}
        emptyIcon={VehicleIcon}
        emptyTitle="Aucun véhicule trouvé"
        emptyMessage={searchQuery ? "Essayez d'ajuster vos critères de recherche" : "Aucun véhicule ne correspond au filtre sélectionné"}
        totalCount={filteredVehicles.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      >
        {paginateData(filteredVehicles).map((vehicle) => (
          <TableRow
            key={vehicle.id}
            sx={{ "&:hover": { backgroundColor: theme.palette.action.hover } }}
          >
            <TableCell>
              <Typography fontWeight={600}>{vehicle.licensePlate}</Typography>
            </TableCell>
            <TableCell>
              <Chip
                label={vehicle.availability || "Inconnu"}
                color={getAvailabilityColor(vehicle.availability || "")}
                size="small"
              />
            </TableCell>
            <TableCell>
              <Chip
                label={vehicle.status || "Inconnu"}
                color={getStatusColor(vehicle.status || "")}
                size="small"
              />
            </TableCell>
            <TableCell>{vehicle.barracks?.name || "Non assigné"}</TableCell>
            <TableCell>
              <IconButton 
                size="small" 
                color="primary"
                onClick={() => navigate(`/dashboard/vehicle/${vehicle.id}`)}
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
