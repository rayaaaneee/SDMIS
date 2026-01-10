import { Chip, IconButton, Stack, TableCell, TableRow, Typography, useTheme } from "@mui/material";
import {
  Warning as IncidentIcon,
  Visibility as ViewIcon,
  LocalFireDepartment as FireIcon,
  Water as WaterIcon,
  MedicalServices as MedicalIcon,
  Speed as SpeedIcon,
} from "@mui/icons-material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

interface Incident {
  id: string;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  location: string;
  status: "active" | "pending" | "resolved";
  timestamp: string;
  teams: number;
}

const columns: TableColumn[] = [
  { label: "ID", key: "id" },
  { label: "Type", key: "type" },
  { label: "Sévérité", key: "severity" },
  { label: "Localisation", key: "location" },
  { label: "Statut", key: "status" },
  { label: "Horodatage", key: "timestamp" },
  { label: "Équipes", key: "teams" },
  { label: "Actions", key: "actions" },
];

const getSeverityColor = (severity: string): "error" | "warning" | "info" | "success" => {
  switch (severity) {
    case "critical": return "error";
    case "high": return "warning";
    case "medium": return "info";
    case "low": return "success";
    default: return "info";
  }
};

const getStatusColor = (status: string): "error" | "warning" | "success" | "info" => {
  switch (status) {
    case "active": return "error";
    case "pending": return "warning";
    case "resolved": return "success";
    default: return "info";
  }
};

const getIncidentIcon = (type: string) => {
  switch (type) {
    case "fire": return <FireIcon />;
    case "water": return <WaterIcon />;
    case "medical": return <MedicalIcon />;
    default: return <SpeedIcon />;
  }
};

// Sample data - will be replaced with API call
const incidents: Incident[] = [
  { id: "INC-001", type: "fire", severity: "high", location: "123 Rue de la République, Lyon", status: "active", timestamp: "10 minutes ago", teams: 3 },
  { id: "INC-002", type: "medical", severity: "critical", location: "45 Avenue Jean Jaurès, Lyon", status: "active", timestamp: "25 minutes ago", teams: 2 },
  { id: "INC-003", type: "water", severity: "medium", location: "78 Cours Gambetta, Lyon", status: "pending", timestamp: "1 hour ago", teams: 0 },
  { id: "INC-004", type: "fire", severity: "low", location: "12 Place Bellecour, Lyon", status: "resolved", timestamp: "2 hours ago", teams: 1 },
];

export default function DashboardIncidents() {
  usePageTitle("Incidents");
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [tabValue, setTabValue] = useState(0);

  const {
    page,
    rowsPerPage,
    handleChangePage,
    handleChangeRowsPerPage,
    resetPage,
    paginateData,
  } = usePagination(10);

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      tabValue === 0 ||
      (tabValue === 1 && incident.status === "active") ||
      (tabValue === 2 && incident.status === "pending") ||
      (tabValue === 3 && incident.status === "resolved");

    return matchesSearch && matchesTab;
  });

  const activeCount = incidents.filter((i) => i.status === "active").length;
  const pendingCount = incidents.filter((i) => i.status === "pending").length;
  const resolvedCount = incidents.filter((i) => i.status === "resolved").length;

  const stats: StatItem[] = [
    { label: "Total Incidents", value: incidents.length, color: theme.palette.primary.main },
    { label: "Actifs", value: activeCount, color: theme.palette.error.main },
    { label: "En Attente", value: pendingCount, color: theme.palette.warning.main },
    { label: "Résolus Aujourd'hui", value: resolvedCount, color: theme.palette.success.main },
  ];

  const tabs: TabItem[] = [
    { label: "Tous", count: incidents.length },
    { label: "Actifs", count: activeCount },
    { label: "En Attente", count: pendingCount },
    { label: "Résolus", count: resolvedCount },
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
        title="Incidents"
        subtitle="Surveiller et gérer les incidents d'urgence"
        icon={IncidentIcon}
        color={theme.palette.error.main}
      />

      <DashboardStatsGrid stats={stats} />

      <DashboardSearchCard
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Rechercher par ID, type ou localisation..."
        tabs={tabs}
        tabValue={tabValue}
        onTabChange={handleTabChange}
        tabColor={theme.palette.error.main}
      />

      <DashboardTable
        columns={columns}
        headerColor={theme.palette.error.main}
        isEmpty={filteredIncidents.length === 0}
        emptyIcon={IncidentIcon}
        emptyTitle="Aucun incident trouvé"
        emptyMessage={searchQuery ? "Essayez d'ajuster vos critères de recherche" : "Aucun incident ne correspond au filtre sélectionné"}
        totalCount={filteredIncidents.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      >
        {paginateData(filteredIncidents).map((incident) => (
          <TableRow
            key={incident.id}
            sx={{ "&:hover": { backgroundColor: theme.palette.action.hover } }}
          >
            <TableCell>{incident.id}</TableCell>
            <TableCell>
              <Stack direction="row" spacing={1} alignItems="center">
                {getIncidentIcon(incident.type)}
                <Typography sx={{ textTransform: "capitalize" }}>{incident.type}</Typography>
              </Stack>
            </TableCell>
            <TableCell>
              <Chip label={incident.severity} color={getSeverityColor(incident.severity)} size="small" sx={{ textTransform: "capitalize" }} />
            </TableCell>
            <TableCell>{incident.location}</TableCell>
            <TableCell>
              <Chip label={incident.status} color={getStatusColor(incident.status)} size="small" sx={{ textTransform: "capitalize" }} />
            </TableCell>
            <TableCell>
              <Typography variant="body2">{incident.timestamp}</Typography>
            </TableCell>
            <TableCell>
              <Chip label={`${incident.teams} ${incident.teams === 1 ? "équipe" : "équipes"}`} variant="outlined" size="small" />
            </TableCell>
            <TableCell>
              <IconButton 
                size="small" 
                color="primary"
                onClick={() => navigate(`/dashboard/incident/${incident.id}`)}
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
