import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  LocalFireDepartment,
  LocalHospital,
  DirectionsCar,
  Schedule,
  Speed,
  Water,
  CheckCircle,
  Cancel,
  Warning,
} from '@mui/icons-material';

import {
  analyzeIncident,
  type DecisionResult,
  type VehicleRecommendation,
  formatEstimatedArrival,
  formatDistance,
  formatDuration,
} from '@/services/decisionEngine';
import type { Incident } from '@/types/domain';

interface Props {
  open: boolean;
  onClose: () => void;
  incident: Incident | null;
  onVehicleSelect: (recommendations: VehicleRecommendation[]) => void;
  onShowRoutes?: (incident: Incident, recommendations: VehicleRecommendation[]) => void;
}

const DecisionEngineDialog: React.FC<Props> = ({
  open,
  onClose,
  incident,
  onVehicleSelect,
  onShowRoutes,
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedVehicles, setSelectedVehicles] = useState<Set<string>>(new Set());

  // Analyser l'incident quand le dialog s'ouvre
  useEffect(() => {
    if (open && incident) {
      handleAnalyze();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, incident]);

  const handleAnalyze = useCallback(async () => {
    if (!incident) return;

    setLoading(true);
    setResult(null);
    setSelectedVehicles(new Set());

    try {
      const analysisResult = await analyzeIncident(incident);
      setResult(analysisResult);

      // Sélectionner automatiquement les véhicules recommandés
      if (analysisResult.success && analysisResult.result) {
        const topVehicles = analysisResult.result.selectedVehicles
          .slice(0, 3) // Top 3
          .map(v => v.vehicleId);
        setSelectedVehicles(new Set(topVehicles));
      }
    } catch (error) {
      console.error('Erreur analyse:', error);
      setResult({
        success: false,
        error: 'Erreur lors de l\'analyse de l\'incident',
      });
    } finally {
      setLoading(false);
    }
  }, [incident]);

  const handleVehicleToggle = (vehicleId: string) => {
    const newSelected = new Set(selectedVehicles);
    if (newSelected.has(vehicleId)) {
      newSelected.delete(vehicleId);
    } else {
      newSelected.add(vehicleId);
    }
    setSelectedVehicles(newSelected);
  };

  const handleShowRoutes = useCallback(() => {
    if (result?.success && result.result && onShowRoutes && incident) {
      const selectedRecommendations = result.result.selectedVehicles.filter(v =>
        selectedVehicles.has(v.vehicleId)
      );
      onShowRoutes(incident, selectedRecommendations);
    }
  }, [result, selectedVehicles, onShowRoutes, incident]);

  const handleConfirm = useCallback(() => {
    if (result?.success && result.result) {
      const selectedRecommendations = result.result.selectedVehicles.filter(v =>
        selectedVehicles.has(v.vehicleId)
      );
      onVehicleSelect(selectedRecommendations);
    }
    onClose();
  }, [result, selectedVehicles, onVehicleSelect, onClose]);

  const getVehicleIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'ambulance':
        return <LocalHospital color="error" />;
      case 'fire_truck':
      case 'ladder_truck':
      case 'water_tender':
        return <LocalFireDepartment color="warning" />;
      default:
        return <DirectionsCar color="primary" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'NOT_AVAILABLE':
        return <Cancel color="error" />;
      case 'INSUFFICIENT_CREW':
      case 'INSUFFICIENT_WATER':
        return <Warning color="warning" />;
      default:
        return <Cancel color="disabled" />;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { minHeight: '70vh', borderRadius: 3 }
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        🧠 Moteur de Décision SDMIS
        {incident && (
          <Chip
            label={`Incident #${incident.id}`}
            size="small"
            color="primary"
          />
        )}
      </DialogTitle>

      <DialogContent dividers>
        {loading && (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <Stack alignItems="center" spacing={2}>
              <CircularProgress size={40} />
              <Typography variant="body2" color="text.secondary">
                Analyse en cours par le moteur de décision...
              </Typography>
            </Stack>
          </Box>
        )}

        {!loading && result && !result.success && (
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="subtitle2">Erreur d'analyse</Typography>
            <Typography variant="body2">
              {result.error || result.message || 'Erreur inconnue'}
            </Typography>
          </Alert>
        )}

        {!loading && result?.success && result.result && (
          <>
            {/* Informations sur l'analyse */}
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h6" color="success.main">
                      ✅ Analyse terminée
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {result.result.selectedVehicles.length} véhicule(s) recommandé(s)
                      sur {result.result.selectedVehicles.length + result.result.rejectedVehicles.length} évalués
                    </Typography>
                  </Box>
                  <Chip
                    label={`${result.result.calculationTime}ms`}
                    size="small"
                    icon={<Speed />}
                  />
                </Stack>
              </CardContent>
            </Card>

            {/* Onglets */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
              <Tabs value={selectedTab} onChange={(_, newValue) => setSelectedTab(newValue)}>
                <Tab
                  label={`Recommandés (${result.result.selectedVehicles.length})`}
                  icon={<CheckCircle />}
                />
                <Tab
                  label={`Rejetés (${result.result.rejectedVehicles.length})`}
                  icon={<Cancel />}
                />
              </Tabs>
            </Box>

            {/* Véhicules recommandés */}
            {selectedTab === 0 && (
              <Stack spacing={2}>
                {result.result.selectedVehicles.length === 0 ? (
                  <Alert severity="warning">
                    Aucun véhicule disponible pour cet incident
                  </Alert>
                ) : (
                  result.result.selectedVehicles.map((vehicle, index) => (
                    <Card
                      key={vehicle.vehicleId}
                      variant="outlined"
                      sx={{
                        cursor: 'pointer',
                        border: selectedVehicles.has(vehicle.vehicleId) ? 2 : 1,
                        borderColor: selectedVehicles.has(vehicle.vehicleId)
                          ? 'primary.main'
                          : 'divider',
                        '&:hover': { borderColor: 'primary.main' }
                      }}
                      onClick={() => handleVehicleToggle(vehicle.vehicleId)}
                    >
                      <CardContent>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                          <Stack direction="row" spacing={2} alignItems="center" flex={1}>
                            {getVehicleIcon(vehicle.vehicleType)}
                            <Box flex={1}>
                              <Stack direction="row" alignItems="center" spacing={1}>
                                <Typography variant="h6">
                                  {vehicle.vehicleId}
                                </Typography>
                                <Chip
                                  label={`#${index + 1}`}
                                  size="small"
                                  color="primary"
                                />
                                <Chip
                                  label={`Score: ${vehicle.score}`}
                                  size="small"
                                  color={getScoreColor(vehicle.score)}
                                />
                              </Stack>
                              <Typography variant="body2" color="text.secondary">
                                {vehicle.vehicleType} - {vehicle.caserne}
                              </Typography>
                            </Box>
                          </Stack>

                          <Stack spacing={1} alignItems="flex-end">
                            <Stack direction="row" spacing={1}>
                              <Chip
                                icon={<Schedule />}
                                label={formatEstimatedArrival(vehicle.estimatedArrivalTime)}
                                size="small"
                              />
                              <Chip
                                label={formatDistance(vehicle.route.distance)}
                                size="small"
                              />
                              <Chip
                                label={formatDuration(vehicle.route.duration)}
                                size="small"
                              />
                            </Stack>
                            {vehicle.waterRefillNeeded && (
                              <Chip
                                icon={<Water />}
                                label="Ravitaillement eau"
                                size="small"
                                color="info"
                              />
                            )}
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))
                )}
              </Stack>
            )}

            {/* Véhicules rejetés */}
            {selectedTab === 1 && result.result && (
              <List>
                {result.result.rejectedVehicles.map((rejected, index) => (
                  <React.Fragment key={rejected.vehicleId}>
                    <ListItem>
                      <ListItemIcon>
                        {getReasonIcon(rejected.reason)}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="subtitle2">
                              {rejected.vehicleId}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              ({rejected.vehicleType})
                            </Typography>
                          </Stack>
                        }
                        secondary={rejected.reason}
                      />
                    </ListItem>
                    {result.result && index < result.result.rejectedVehicles.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          Annuler
        </Button>
        <Button onClick={handleAnalyze} disabled={loading || !incident}>
          🔄 Réanalyser
        </Button>
        {onShowRoutes && (
          <Button
            onClick={handleShowRoutes}
            disabled={loading || !result?.success || selectedVehicles.size === 0}
            color="info"
          >
            🗺️ Voir Trajectoires
          </Button>
        )}
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={loading || !result?.success || selectedVehicles.size === 0}
        >
          Affecter {selectedVehicles.size} véhicule(s)
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DecisionEngineDialog;