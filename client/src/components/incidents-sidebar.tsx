import { type FC, useState, useCallback } from "react";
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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import fire from "../assets/icons/fire.svg";
import { keyframes } from "@mui/system";
import buildingFire from "../assets/icons/building_3433446.png";
import { useTeams, type TeamMember } from "./utils/useTeams";
import { AffectTeamTable, type AffectTeamTableHandle } from "./AffectTeamTable";
import { postWithAuth } from "@/lib/fetchWithAuth";
import React from "react";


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
    onAssignWithRoute?: (i: Incident) => void;
}> = ({ inc, onClick, onAffect, onAssignWithRoute }) => {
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
                        : "Coordonnées inconnues"}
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
                    {(inc.status ?? "").toUpperCase() !== "TERMINE" && (
                        <>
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
                                    height: "24px",
                                    padding: "0 8px",
                                    minWidth: "auto",
                                    fontSize: "0.8125rem",
                                    bgcolor: "red",
                                }}
                            >
                                Affect
                            </Button>
                            {onAssignWithRoute && (
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation(); // prevent card click
                                        onAssignWithRoute(inc);
                                    }}
                                    sx={{
                                        textTransform: "none",
                                        borderRadius: "16px",
                                        height: "24px",
                                        padding: "0 8px",
                                        minWidth: "auto",
                                        fontSize: "0.8125rem",
                                    }}
                                >
                                    🛣️ Route
                                </Button>
                            )}
                        </>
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
}) => {
    const [open, setOpen] = useState(true);
    const affectRef = React.useRef<AffectTeamTableHandle | null>(null);

    // popup "affect team"
    const [affectOpen, setAffectOpen] = useState(false);
    const [incidentToAffect, setIncidentToAffect] = useState<Incident | null>(null);

    const handleAffect = (inc: Incident) => {
        setIncidentToAffect(inc);
        setAffectOpen(true);
        refetchTeams();
    };

    const handleCloseAffect = useCallback(() => {
        setAffectOpen(false);
        setIncidentToAffect(null);
    }, []);

    const { teams, loading: teamsLoading, error: teamsError, refetch: refetchTeams } = useTeams({ includeBusy: true });

    const handleTeamAssign = useCallback(
        async (selectedTeams: TeamMember[]) => {
            if (!incidentToAffect?.id) return;

            try {
                const vehiculeIds = selectedTeams.map((t) => t.id).filter(Boolean);

                // POST avec token Keycloak
                await postWithAuth<void>("http://localhost:8081/api/interventions", {
                    incident_id: incidentToAffect.id,
                    vehicule_ids: vehiculeIds,
                    decision_auto: false,
                });

                handleCloseAffect();
                refetchTeams();
            } catch (e) {
                console.error("Erreur lors de l'affectation", e);
            }
        },
        [incidentToAffect, handleCloseAffect, refetchTeams]
    );


    if (!open) {
        return (
            <Box
                sx={{
                    position: "absolute",
                    right: 60,
                    bottom: 25,
                    zIndex: 1300,
                }}
            >
                <Button
                    variant="contained"
                    onClick={() => setOpen(true)}
                >
                    Incidents en cours ({activeIncidents.length})
                </Button>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                position: "absolute",
                right: 16,
                bottom: 16,
                zIndex: 1300,
            }}
        >
            <Paper
                elevation={4}
                sx={{
                    width: 360,
                    maxHeight: "70vh",
                    borderRadius: 3,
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
                        px: 2,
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
                        <Typography variant="h6" component="h3">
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
                        p: 2,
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
                            En cours
                        </Typography>
                        <Stack spacing={1}>
                            {activeIncidents.length === 0 ? (
                                <Typography variant="caption" color="text.secondary">
                                    Aucun incident en cours
                                </Typography>
                            ) : (
                                activeIncidents.map((inc) => (
                                    <IncidentCard
                                        key={inc.id ?? `${inc.latitude}-${inc.longitude}`}
                                        inc={inc}
                                        onClick={onSelect}
                                        onAffect={handleAffect}
                                        onAssignWithRoute={onAssign}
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
                            Historique (Terminé)
                        </Typography>
                        <Stack spacing={1}>
                            {historyIncidents.length === 0 ? (
                                <Typography variant="caption" color="text.secondary">
                                    Aucun incident terminé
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
                                        onAssignWithRoute={onAssign}
                                    />
                                ))
                            )}
                        </Stack>
                    </Box>
                </Box>
            </Paper>

            {/* Affect team popup (placeholder) */}
            <Dialog
                open={affectOpen}
                onClose={handleCloseAffect}
                fullWidth
                maxWidth="lg"
                PaperProps={{
                    sx: {
                        minHeight: "60vh",
                        borderRadius: 3,
                        p: 2,
                    },
                }}
            >
                <DialogTitle sx={{ fontSize: "1.5rem", fontWeight: 600 }}>
                    Affecter une équipe à l’incident
                </DialogTitle>

                <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {incidentToAffect ? (
                        <>
                            <Typography variant="subtitle1" fontWeight={500}>
                                Incident #{incidentToAffect.id ?? "?"} —{" "}
                                {incidentToAffect.type ||
                                    incidentToAffect.typeIncident?.name ||
                                    "Unknown"}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Coordonnées:{" "}
                                {incidentToAffect.latitude != null && incidentToAffect.longitude != null
                                    ? `${incidentToAffect.latitude.toFixed(6)}, ${incidentToAffect.longitude.toFixed(6)}`
                                    : "Non disponibles"}
                            </Typography>

                            <Typography variant="body2" fontWeight={500} sx={{ mt: 2 }}>
                                Équipes disponibles:
                            </Typography>
                            <AffectTeamTable
                                ref={affectRef}
                                teams={teams}
                                loading={teamsLoading}
                                error={teamsError}
                                onAffect={handleTeamAssign}

                            />
                        </>
                    ) : (
                        <Typography>Aucun incident sélectionné.</Typography>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => affectRef.current?.affect()} disabled={teamsLoading}>
                        Affecter
                    </Button>
                    <Button onClick={handleCloseAffect}>Fermer</Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default IncidentsSidebar;
