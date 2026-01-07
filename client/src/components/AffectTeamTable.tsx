import React, { useState, forwardRef, useImperativeHandle } from "react";
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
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

export type AffectTeamTableHandle = {
    affect: () => void;
    getSelected: () => TeamMember[];
    clearSelection: () => void;
    close: () => void;
};

export const AffectTeamTable = forwardRef<AffectTeamTableHandle, AffectTeamTableProps>(({
    teams,
    loading,
    error,
    onAffect,
    onClose,
}, ref) => {
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

    const isSelectable = (t: TeamMember) => t.availability === true;

    const handleToggleSelect = (id?: number) => {
        if (!id) return;
        const team = teams.find((t) => t.id === id);
        if (!team || !isSelectable(team)) return;
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const handleSelectAll = () => {
        const selectableIds = teams.filter(isSelectable).map((t) => t.id).filter(Boolean) as number[];
        if (selectedIds.size === selectableIds.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(selectableIds));
        }
    };

    const handleAffect = () => {
        const selected = teams.filter((t) => t.id && selectedIds.has(t.id));
        onAffect(selected);
    };

    const handleClose = () => {
        setSelectedIds(new Set());
        onClose();
    };  

    useImperativeHandle(
        ref,
        () => ({
            affect: handleAffect,
            getSelected: () => teams.filter((t) => t.id && selectedIds.has(t.id)) as TeamMember[],
            clearSelection: () => setSelectedIds(new Set()),
            close: handleClose,
        }),
        [selectedIds, teams]
    );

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
                                        selectedIds.size > 0 && selectedIds.size < teams.filter(isSelectable).length
                                    }
                                    checked={selectedIds.size > 0 && selectedIds.size === teams.filter(isSelectable).length}
                                    onChange={handleSelectAll}
                                />
                            </TableCell>
                            <TableCell>ID</TableCell>
                            <TableCell>Nom radio</TableCell>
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
                                    opacity: isSelectable(team) ? 1 : 0.6,
                                }}
                            >
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        checked={team.id ? selectedIds.has(team.id) : false}
                                        onChange={() => handleToggleSelect(team.id)}
                                        disabled={!isSelectable(team)}
                                        inputProps={{ 'aria-label': isSelectable(team) ? 'sélectionner' : 'indisponible' }}
                                    />
                                </TableCell>
                                <TableCell>{team.id}</TableCell>
                                <TableCell>{team.radioName || team.licensePlate || "—"}</TableCell>
                                <TableCell>{team.status || "—"}</TableCell>
                                <TableCell>
                                    {team.availability ? (
                                        <Typography variant="body2" sx={{ color: "green" }}>
                                            ✓ Available
                                        </Typography>
                                    ) : (
                                        <Typography variant="body2" sx={{ color: "red" }}>
                                            ✗ Busy
                                        </Typography>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
});

// Optional: set a display name for better React DevTools
AffectTeamTable.displayName = "AffectTeamTable";
