import React, { useState } from "react";
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Checkbox,
    CircularProgress,
    Typography,
    Alert,
} from "@mui/material";
import type { TeamMember } from "./utils/useTeams";

interface AffectTeamTableProps {
    teams: TeamMember[];
    loading: boolean;
    error: string | null;
    onAffect: (selectedTeams: TeamMember[]) => void;
    onClose: () => void;
}

export const AffectTeamTable: React.FC<AffectTeamTableProps> = ({
    teams,
    loading,
    error,
    onAffect,
    onClose,
}) => {
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

    const handleToggleSelect = (id?: number) => {
        if (!id) return;
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const handleSelectAll = () => {
        if (selectedIds.size === teams.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(teams.map((t) => t.id).filter(Boolean) as number[]));
        }
    };

    const handleAffect = () => {
        const selected = teams.filter((t) => t.id && selectedIds.has(t.id));
        onAffect(selected);
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mb: 2 }}>
                {error}
            </Alert>
        );
    }

    if (teams.length === 0) {
        return (
            <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                    Aucune équipe disponible
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TableContainer component={Paper}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ bgcolor: "grey.100" }}>
                            <TableCell padding="checkbox">
                                <Checkbox
                                    indeterminate={
                                        selectedIds.size > 0 && selectedIds.size < teams.length
                                    }
                                    checked={selectedIds.size === teams.length}
                                    onChange={handleSelectAll}
                                />
                            </TableCell>
                            <TableCell>ID</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Statut</TableCell>
                            <TableCell>Disponibilité</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {teams.map((team) => (
                            <TableRow
                                key={team.id}
                                hover
                                sx={{
                                    bgcolor: team.id && selectedIds.has(team.id) ? "action.selected" : undefined,
                                }}
                            >
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        checked={team.id ? selectedIds.has(team.id) : false}
                                        onChange={() => handleToggleSelect(team.id)}
                                    />
                                </TableCell>
                                <TableCell>{team.id}</TableCell>
                                <TableCell>{team.type || "—"}</TableCell>
                                <TableCell>{team.statut || "—"}</TableCell>
                                <TableCell>
                                    {team.disponibilite ? (
                                        <Typography variant="body2" sx={{ color: "green" }}>
                                            ✓ Disponible
                                        </Typography>
                                    ) : (
                                        <Typography variant="body2" sx={{ color: "red" }}>
                                            ✗ Occupée
                                        </Typography>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Button onClick={onClose} variant="outlined">
                    Annuler
                </Button>
                <Button
                    onClick={handleAffect}
                    variant="contained"
                    disabled={selectedIds.size === 0}
                >
                    Affecter ({selectedIds.size})
                </Button>
            </Box>
        </Box>
    );
};
