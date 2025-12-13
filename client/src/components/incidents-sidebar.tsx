import React, { type FC, useState } from "react";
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
import fire from "../assets/icons/fire.svg"; // adjust path if needed

export type Incident = {
    id?: number;
    type?: string;
    typeIncident?: { id?: number; nom?: string; categorie?: string | null };
    latitude?: number;
    longitude?: number;
    gravite?: number;
    statut?: string;
};

type Props = {
    activeIncidents: Incident[];
    historyIncidents: Incident[];
    onSelect: (inc: Incident) => void;
    onClose?: () => void;
};

const IncidentCard: FC<{ inc: Incident; onClick: (i: Incident) => void }> = ({
    inc,
    onClick,
}) => {
    const label = inc.type || inc.typeIncident?.nom || "Inconnu";

    return (
        <Card
            variant="outlined"
            onClick={() => onClick(inc)}
            sx={{
                cursor: "pointer",
                "&:hover": {
                    backgroundColor: "grey.50",
                },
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
                            src={fire}
                            alt="Fire icon"
                            sx={{ width: 20, height: 20 }}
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
                        label={`Gravité: ${inc.gravite ?? "-"}`}
                        size="small"
                        variant="outlined"
                    />
                    <Chip
                        label={`Statut: ${inc.statut ?? "-"}`}
                        size="small"
                        variant="outlined"
                    />
                </Stack>
            </CardContent>
        </Card>
    );
};

const IncidentsSidebar: FC<Props> = ({
    activeIncidents,
    historyIncidents,
    onSelect,
    onClose,
}) => {
    const [open, setOpen] = useState(true);

    // Collapsed state: just show a small button with the number of active incidents
    if (!open) {
        return (
            <Box
                sx={{
                    position: "absolute",
                    right: 16,
                    bottom: 16,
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

    // Expanded state: rounded container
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
