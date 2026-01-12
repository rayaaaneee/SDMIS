import { useState, forwardRef, useImperativeHandle } from "react";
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

    useImperativeHandle(
        ref,
        () => {
            const handleAffect = () => {
                const selected = teams.filter((t) => t.id && selectedIds.has(t.id));
                onAffect(selected);
            };

            return {
                affect: handleAffect,
                getSelected: () => teams.filter((t) => t.id && selectedIds.has(t.id)) as TeamMember[],
                clearSelection: () => setSelectedIds(new Set()),
                close: () => setSelectedIds(new Set()),
            };
        },
        [selectedIds, teams, onAffect]
    );

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", p: { xs: 2, sm: 4 } }}>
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
            <Box sx={{ p: { xs: 1.5, sm: 2 }, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                    Aucune équipe disponible
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 1.5, sm: 2 } }}>
            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: { xs: 500, sm: 650 } }}>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "grey.100" }}>
                            <TableCell padding="checkbox">
                                <Checkbox
                                    indeterminate={
                                        selectedIds.size > 0 && selectedIds.size < teams.filter(isSelectable).length
                                    }
                                    checked={selectedIds.size > 0 && selectedIds.size === teams.filter(isSelectable).length}
                                    onChange={handleSelectAll}
                                    size="small"
                                />
                            </TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>ID</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Nom Radio</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Statut</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Disponibilité</TableCell>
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
                                        size="small"
                                        inputProps={{ 'aria-label': isSelectable(team) ? 'select' : 'unavailable' }}
                                    />
                                </TableCell>
                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{team.id}</TableCell>
                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{team.radioName || team.licensePlate || "—"}</TableCell>
                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{team.status || "—"}</TableCell>
                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                    {team.availability ? (
                                        <Typography variant="body2" sx={{ color: "green", fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                            ✓ Disponible
                                        </Typography>
                                    ) : (
                                        <Typography variant="body2" sx={{ color: "red", fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                            ✗ Occupé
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
