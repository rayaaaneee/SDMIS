import { Chip, IconButton, Stack, TableCell, TableRow, Typography, useTheme, Skeleton, Alert } from "@mui/material";
import {
  Warning as IncidentIcon,
  Visibility as ViewIcon,
  LocalFireDepartment as FireIcon,
  Water as WaterIcon,
  MedicalServices as MedicalIcon,
  Speed as SpeedIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePagination } from "@/hooks/use-pagination";
import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";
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

interface ApiIncident {
  id: number;
  type?: string;
  typeIncident?: {
    id: number;
    nom: string;
    categorie?: string;
  };
  latitude?: number;
  longitude?: number;
  severity?: number;
  status?: string;
}

interface Incident {
  id: number;
  type: string;
  severity: number;
  location: string;
  status: string;
  timestamp: string;
}

const columns: TableColumn[] = [
  { label: "ID", key: "id" },
  { label: "Type", key: "type" },
  { label: "Gravité", key: "severity" },
  { label: "Coordonnées", key: "location" },
  { label: "Statut", key: "status" },
  { label: "Actions", key: "actions" },
];

const getSeverityColor = (severity: number): "error" | "warning" | "info" | "success" => {
  if (severity >= 4) return "error";
  if (severity >= 3) return "warning";
  if (severity >= 2) return "info";
  return "success";
};

const getSeverityLabel = (severity: number): string => {
  if (severity >= 5) return "Critique";
  if (severity >= 4) return "Élevée";
  if (severity >= 3) return "Moyenne";
  if (severity >= 2) return "Faible";
  return "Mineure";
};

const getStatusColor = (status: string): "error" | "warning" | "success" | "info" => {
  switch (status) {
    case "EN_COURS":
    case "ACTIVE": return "error";
    case "PENDING": return "warning";
    case "CLOTURE":
    case "CLOSED": return "success";
    default: return "info";
  }
};

const getStatusLabel = (status: string): string => {
  const statusMap: Record<string, string> = {
    'EN_COURS': 'En cours',
    'ACTIVE': 'Actif',
    'CLOTURE': 'Clôturé',
    'CLOSED': 'Clôturé',
    'PENDING': 'En attente',
  };
  return statusMap[status] || status;
};

const getIncidentIcon = (type: string) => {
  const lowerType = type?.toLowerCase() || '';
  if (lowerType.includes("feu") || lowerType.includes("incendie") || lowerType.includes("fire")) {
    return <FireIcon />;
  }
  if (lowerType.includes("eau") || lowerType.includes("inondation") || lowerType.includes("water")) {
    return <WaterIcon />;
  }
  if (lowerType.includes("médic") || lowerType.includes("secours") || lowerType.includes("medical")) {
    return <MedicalIcon />;
  }
  return <SpeedIcon />;
};

export default function DashboardIncidents() {
  usePageTitle("Incidents");
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    page,
    rowsPerPage,
    handleChangePage,
    handleChangeRowsPerPage,
    resetPage,
    paginateData,
  } = usePagination(10);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetchWithAuth(getApiUrl("/api/incidents"));
        
        if (!response.ok) {
          throw new Error(`Erreur ${response.status}: ${response.statusText}`);
        }
        
        const data: ApiIncident[] = await response.json();
        
        // Transform API data to component format
        const transformedIncidents: Incident[] = data.map(incident => ({
          id: incident.id,
          type: incident.typeIncident?.nom || incident.type || 'Incident',
          severity: incident.severity || 1,
          location: incident.latitude && incident.longitude 
            ? `${incident.latitude.toFixed(4)}, ${incident.longitude.toFixed(4)}`
            : 'Non spécifié',
          status: incident.status || 'UNKNOWN',
          timestamp: '-',
        }));
        
        setIncidents(transformedIncidents);
      } catch (err) {
        console.error('Failed to fetch incidents:', err);
        setError('Erreur lors du chargement des incidents');
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.id.toString().includes(searchQuery.toLowerCase()) ||
      incident.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      tabValue === 0 ||
      (tabValue === 1 && (incident.status === "EN_COURS" || incident.status === "ACTIVE")) ||
      (tabValue === 2 && incident.status === "PENDING") ||
      (tabValue === 3 && (incident.status === "CLOTURE" || incident.status === "CLOSED"));

    return matchesSearch && matchesTab;
  });

  const activeCount = incidents.filter((i) => i.status === "EN_COURS" || i.status === "ACTIVE").length;
  const pendingCount = incidents.filter((i) => i.status === "PENDING").length;
  const resolvedCount = incidents.filter((i) => i.status === "CLOTURE" || i.status === "CLOSED").length;

  const stats: StatItem[] = [
    { label: "Total Incidents", value: incidents.length, color: theme.palette.primary.main },
    { label: "Actifs", value: activeCount, color: theme.palette.error.main },
    { label: "En Attente", value: pendingCount, color: theme.palette.warning.main },
    { label: "Clôturés", value: resolvedCount, color: theme.palette.success.main },
  ];

  const tabs: TabItem[] = [
    { label: "Tous", count: incidents.length },
    { label: "Actifs", count: activeCount },
    { label: "En Attente", count: pendingCount },
    { label: "Clôturés", count: resolvedCount },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    resetPage();
  };

  const handleTabChange = (value: number) => {
    setTabValue(value);
    resetPage();
  };

  if (loading) {
    return (
      <DashboardPageLayout>
        <DashboardHeader
          title="Incidents"
          subtitle="Surveiller et gérer les incidents d'urgence"
          icon={IncidentIcon}
          color={theme.palette.error.main}
        />
        <Stack spacing={2} sx={{ mt: 3 }}>
          <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
        </Stack>
      </DashboardPageLayout>
    );
  }

  return (
    <DashboardPageLayout>
      <DashboardHeader
        title="Incidents"
        subtitle="Surveiller et gérer les incidents d'urgence"
        icon={IncidentIcon}
        color={theme.palette.error.main}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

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
            sx={{ 
              "&:hover": { backgroundColor: theme.palette.action.hover },
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/dashboard/incident/${incident.id}`)}
          >
            <TableCell>#{incident.id}</TableCell>
            <TableCell>
              <Stack direction="row" spacing={1} alignItems="center">
                {getIncidentIcon(incident.type)}
                <Typography>{incident.type}</Typography>
              </Stack>
            </TableCell>
            <TableCell>
              <Chip 
                label={`${getSeverityLabel(incident.severity)} (${incident.severity}/5)`} 
                color={getSeverityColor(incident.severity)} 
                size="small" 
              />
            </TableCell>
            <TableCell>
              <Typography variant="body2">{incident.location}</Typography>
            </TableCell>
            <TableCell>
              <Chip 
                label={getStatusLabel(incident.status)} 
                color={getStatusColor(incident.status)} 
                size="small" 
              />
            </TableCell>
            <TableCell>
              <IconButton 
                size="small" 
                color="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/dashboard/incident/${incident.id}`);
                }}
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
