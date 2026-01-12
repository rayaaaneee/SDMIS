import { type FC, useState } from "react";
import {
    Box,
    Paper,
    Typography,
    IconButton,
    Card,
    CardContent,
    Stack,
    Chip,
    Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import fire from "../assets/icons/fire.svg";
import { keyframes } from "@mui/system";
import buildingFire from "../assets/icons/building_3433446.png";
import { useIncidentActions } from "./utils/useIncidentActions";

export type Incident = {
    id?: number;
    type?: string;
    typeIncident?: { id?: number; name?: string; category?: string | null };
    latitude?: number;
    longitude?: number;
    severity?: number;
    status?: string;
};

type Props = {
    activeIncidents: Incident[];
    historyIncidents: Incident[];
    onSelect: (inc: Incident) => void;
    onAssign?: (inc: Incident) => void;
    onClose?: () => void;
    onClearRoutes?: () => void; // Nouvelle prop pour effacer les trajets
};

const breathing_en_cours = keyframes`
    0% {
        box-shadow: 0 0 0 0 rgba(0, 55, 255, 0.6);
    }
    70% {
        box-shadow: 0 0 0 10px rgba(244, 67, 54, 0);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(244, 67, 54, 0);
    }
`;

const breathing_new = keyframes`
    0% {
        box-shadow: 0 0 0 0 rgba(255, 0, 0, 1);
    }
    70% {
        box-shadow: 0 0 0 10px rgba(244, 67, 54, 0);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(244, 67, 54, 0);
    }
`;

const normalize = (s?: string) => (s ?? "").toLowerCase().trim();

const getIncidentIcon = (inc: Incident) => {
    const t =
        normalize(inc.type) ||
        normalize(inc.typeIncident?.name)

    if (t.includes("building") || t.includes("immeuble") || t.includes("habitation")) {
        return buildingFire;
    }

    if (t.includes("fire") || t.includes("feu") || t.includes("incendie")) {
        return fire;
    }

    return fire; // default
};

const IncidentCard: FC<{
    inc: Incident;
    onClick: (i: Incident) => void;
    onAffect: (i: Incident) => void;
    onTraiter: (i: Incident) => void;
}> = ({ inc, onClick, onAffect, onTraiter }) => {
    const label = inc.type || inc.typeIncident?.name || "Unknown";
    const isEnCours = (inc.status ?? "").toUpperCase() === "EN_COURS";
    const isNew = (inc.status ?? "").toUpperCase() === "NEW";

    return (
        <Card
            variant="outlined"
            onClick={() => onClick(inc)}
            sx={{
                cursor: "pointer",
                position: "relative",
                "&:hover": {
                    backgroundColor: "grey.50",
                },
                ...(isEnCours && {
                    borderColor: "bleu.primary",
                    animation: `${breathing_en_cours} 2s ease-out infinite`,
                }),
                ...(isNew && {
                    borderColor: "red.primary",
                    animation: `${breathing_new} 2s ease-out infinite`,

                }),
            }}
        >
            <CardContent
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.5,
                    p: 1.5,
                    "&:last-child": { pb: 1.5 },
                }}
            >
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Box
                            component="img"
                            src={getIncidentIcon(inc)}
                            alt="Fire icon"
                            sx={{
                                width: 20,
                                height: 20,
                                filter: isEnCours ? "drop-shadow(0 0 6px rgba(244, 67, 54, 1))" : "none",
                            }}

                        />
                        <Typography variant="body2" fontWeight={500}>
                            {label}
                        </Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                        #{inc.id ?? "?"}
                    </Typography>
                </Stack>

                <Typography variant="caption" color="text.secondary">
                    {inc.latitude != null && inc.longitude != null
                        ? `${inc.latitude.toFixed(6)}, ${inc.longitude.toFixed(6)}`
                        : "Unknown coordinates"}
                </Typography>

                <Stack direction="row" spacing={1} mt={0.5}>
                    <Chip
                        label={`Severity: ${inc.severity ?? "-"}`}
                        size="small"
                        variant="outlined"
                    />
                    <Chip
                        label={`Status: ${inc.status ?? "-"}`}
                        size="small"
                        variant="outlined"
                    />

                    {/* Bouton AFFECTER pour les nouveaux incidents */}
                    {(inc.status ?? "").toUpperCase() === "NEW" && (
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation(); // prevent card click
                                onAffect(inc);
                            }}
                            sx={{
                                textTransform: "none",
                                borderRadius: "16px",
                                height: "32px",
                                padding: "0 16px",
                                minWidth: "110px",
                                fontSize: "0.875rem",
                                fontWeight: 600,
                                bgcolor: "primary.main",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                '&:hover': {
                                    bgcolor: "primary.dark",
                                }
                            }}
                        >
                            AFFECTER
                        </Button>
                    )}

                    {/* Bouton TRAITÉ pour les incidents en cours */}
                    {(inc.status ?? "").toUpperCase() === "EN_COURS" && (
                        <Button
                            variant="contained"
                            color="success"
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation(); // prevent card click
                                onTraiter(inc);
                            }}
                            sx={{
                                textTransform: "none",
                                borderRadius: "16px",
                                height: "32px",
                                padding: "0 16px",
                                minWidth: "110px",
                                fontSize: "0.875rem",
                                fontWeight: 600,
                                bgcolor: "success.main",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                '&:hover': {
                                    bgcolor: "success.dark",
                                }
                            }}
                        >
                            TRAITÉ
                        </Button>
                    )}

                    {/* Chip EN COURS pour les incidents en cours (en plus du bouton) */}
                    {(inc.status ?? "").toUpperCase() === "EN_COURS" && (
                        <Chip
                            label="🚨 EN COURS"
                            size="small"
                            color="warning"
                            variant="filled"
                        />
                    )}
                </Stack>
            </CardContent>
        </Card>
    );
};

const IncidentsSidebar: FC<Props> = ({
    activeIncidents,
    historyIncidents,
    onSelect,
    onAssign,
    onClose,
    onClearRoutes,
}) => {
    const [open, setOpen] = useState(true);
    const { updateIncidentStatus } = useIncidentActions();

    const handleAffect = (inc: Incident) => {
        // Utiliser le nouveau dialog unifié
        if (onAssign) {
            onAssign(inc);
        }
    };

    const handleTraiter = async (inc: Incident) => {
        if (!inc.id) return;

        try {
            // Mettre à jour le statut à "TERMINE"
            await updateIncidentStatus(inc.id, 'TERMINE');

            // Récupérer les véhicules affectés depuis localStorage et les libérer
            try {
                const assignments = JSON.parse(localStorage.getItem('sdmis_vehicle_assignments') || '{}');
                const vehicleIds = assignments[inc.id] || [];

                if (vehicleIds.length > 0) {
                    console.log(`🚒 Libération de ${vehicleIds.length} véhicule(s) pour l'incident ${inc.id}...`);

                    // Importer les utilitaires
                    const { putWithAuth } = await import('@/lib/fetchWithAuth');
                    const { getApiUrl } = await import('@/lib/apiConfig');

                    // Remettre chaque véhicule à CASERNE
                    for (const vehicleId of vehicleIds) {
                        try {
                            await putWithAuth(
                                getApiUrl(`/api/vehicles/${vehicleId}/state`),
                                { status: 'CASERNE', availability: true }
                            );
                            console.log(`✅ Véhicule ${vehicleId} → CASERNE`);
                        } catch (err) {
                            console.error(`❌ Erreur libération véhicule ${vehicleId}:`, err);
                        }
                    }

                    // Supprimer l'affectation du localStorage
                    delete assignments[inc.id];
                    localStorage.setItem('sdmis_vehicle_assignments', JSON.stringify(assignments));

                    console.log(`✅ ${vehicleIds.length} véhicule(s) libéré(s)`);
                }
            } catch (err) {
                console.error('❌ Erreur récupération/libération véhicules:', err);
            }

            // Effacer les trajets de la carte quand l'incident est terminé
            if (onClearRoutes) {
                onClearRoutes();
            }

            console.log(`✅ Incident ${inc.id} marqué comme traité`);
        } catch (error) {
            console.error('❌ Erreur lors du traitement de l\'incident:', error);
        }
    };

    if (!open) {
        return (
            <Box
                sx={{
                    position: "absolute",
                    right: { xs: 8, sm: 60 },
                    bottom: { xs: 16, sm: 25 },
                    zIndex: 1300,
                }}
            >
                <Button
                    variant="contained"
                    onClick={() => setOpen(true)}
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                    Active Incidents ({activeIncidents.length})
                </Button>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                position: "absolute",
                right: { xs: 8, sm: 16 },
                bottom: { xs: 8, sm: 16 },
                left: { xs: 8, sm: 'auto' },
                zIndex: 1300,
            }}
        >
            <Paper
                elevation={4}
                sx={{
                    width: { xs: '100%', sm: 340, md: 360 },
                    maxHeight: { xs: '60vh', sm: '70vh' },
                    borderRadius: { xs: 2, sm: 3 },
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        px: { xs: 1.5, sm: 2 },
                        py: 1,
                        borderBottom: "1px solid",
                        borderColor: "divider",
                    }}
                >
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <IconButton
                            size="small"
                            onClick={() => setOpen(false)}
                        >
                            <KeyboardArrowDownIcon fontSize="small" />
                        </IconButton>
                        <Typography variant="h6" component="h3" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                            Incidents
                        </Typography>
                    </Stack>

                    {onClose && (
                        <IconButton
                            size="small"
                            onClick={onClose}
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    )}
                </Box>

                {/* Scrollable content */}
                <Box
                    sx={{
                        p: { xs: 1.5, sm: 2 },
                        overflowY: "auto",
                    }}
                >
                    {/* Active incidents */}
                    <Box mb={3}>
                        <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                        >
                            Active
                        </Typography>
                        <Stack spacing={1}>
                            {activeIncidents.length === 0 ? (
                                <Typography variant="caption" color="text.secondary">
                                    No active incidents
                                </Typography>
                            ) : (
                                activeIncidents.map((inc) => (
                                    <IncidentCard
                                        key={inc.id ?? `${inc.latitude}-${inc.longitude}`}
                                        inc={inc}
                                        onClick={onSelect}
                                        onAffect={handleAffect}
                                        onTraiter={handleTraiter}
                                    />
                                ))
                            )}
                        </Stack>
                    </Box>

                    {/* History incidents */}
                    <Box mb={1}>
                        <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                        >
                            History (Completed)
                        </Typography>
                        <Stack spacing={1}>
                            {historyIncidents.length === 0 ? (
                                <Typography variant="caption" color="text.secondary">
                                    No completed incidents
                                </Typography>
                            ) : (
                                historyIncidents.map((inc) => (
                                    <IncidentCard
                                        key={
                                            (inc.id ?? `${inc.latitude}-${inc.longitude}`) + "-hist"
                                        }
                                        inc={inc}
                                        onClick={onSelect}
                                        onAffect={handleAffect}
                                        onTraiter={handleTraiter}
                                    />
                                ))
                            )}
                        </Stack>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
};

export default IncidentsSidebar;