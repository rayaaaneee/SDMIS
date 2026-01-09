import React, { useState, useCallback, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stack,
  Card,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import {
  Star as StarIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useRoutes, type CalculatedRoute } from './utils/useRoutes';
import { useVehicleSelection, type VehicleScore } from './utils/useVehicleSelection';
import { useIncidentActions } from './utils/useIncidentActions';
import { getVehicleTypeLabel } from './utils/vehicleIcons';
import type { Vehicle } from './utils/useVehicles';
import type { Incident } from './incidents-sidebar';

interface Props {
  open: boolean;
  onClose: () => void;
  incident: Incident | null;
  availableVehicles: Vehicle[];
  onAssign: (vehicleId: number, incidentId: number, route: CalculatedRoute) => void;
  onIncidentDeleted?: () => void;
}

const VehicleAssignmentDialog: React.FC<Props> = ({
  open,
  onClose,
  incident,
  availableVehicles,
  onAssign,
  onIncidentDeleted,
}) => {
  const { calculateRoute } = useRoutes();
  const { rankVehicles } = useVehicleSelection();
  const { deleteIncident } = useIncidentActions();
  const [routes, setRoutes] = useState<Map<number, CalculatedRoute>>(new Map());
  const [calculatingVehicles, setCalculatingVehicles] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [vehicleScores, setVehicleScores] = useState<VehicleScore[]>([]);
  const [bestVehicle, setBestVehicle] = useState<VehicleScore | null>(null);
  const [autoCalculationDone, setAutoCalculationDone] = useState(false);
  const [deletingIncident, setDeletingIncident] = useState(false);

  // Calcul automatique des trajets pour tous les véhicules au chargement
  useEffect(() => {
    if (open && incident && availableVehicles.length > 0 && !autoCalculationDone) {
      console.log('🚀 Calcul automatique des trajets pour tous les véhicules...');
      calculateAllRoutes();
    }
  }, [open, incident, availableVehicles, autoCalculationDone]);

  const calculateAllRoutes = useCallback(async () => {
    if (!incident || !incident.latitude || !incident.longitude) {
      setError('Position de l\'incident manquante');
      return;
    }

    const validVehicles = availableVehicles.filter(v => 
      v.id && v.latitude && v.longitude
    );

    if (validVehicles.length === 0) {
      setError('Aucun véhicule avec position valide');
      return;
    }

    setCalculatingVehicles(new Set(validVehicles.map(v => v.id!)));
    setError(null);
    setAutoCalculationDone(true);

    const destination = {
      lat: incident.latitude,
      lng: incident.longitude,
    };

    const routePromises = validVehicles.map(async (vehicle) => {
      try {
        const origin = {
          lat: vehicle.latitude!,
          lng: vehicle.longitude!,
        };

        const route = await calculateRoute(
          vehicle.id!,
          incident.id!,
          origin,
          destination
        );

        return { vehicleId: vehicle.id!, route };
      } catch (err) {
        console.error(`❌ Erreur calcul route véhicule ${vehicle.id}:`, err);
        return { vehicleId: vehicle.id!, route: null };
      }
    });

    try {
      const results = await Promise.all(routePromises);
      const newRoutes = new Map<number, CalculatedRoute>();
      
      results.forEach(({ vehicleId, route }) => {
        if (route) {
          newRoutes.set(vehicleId, route);
        }
      });

      setRoutes(newRoutes);
      console.log(`✅ Calcul terminé: ${newRoutes.size}/${validVehicles.length} trajets calculés`);
    } catch (err) {
      setError('Erreur lors du calcul des trajets');
      console.error('❌ Erreur calcul trajets:', err);
    } finally {
      setCalculatingVehicles(new Set());
    }
  }, [incident, availableVehicles, calculateRoute]);

  // Recalculer les scores quand les routes changent
  useEffect(() => {
    if (incident && availableVehicles.length > 0) {
      const scores = rankVehicles(availableVehicles, incident, routes);
      setVehicleScores(scores);
      setBestVehicle(scores.length > 0 ? scores[0] : null);
      
      if (scores.length > 0) {
        console.log('🎯 Meilleur véhicule:', {
          vehicle: scores[0].vehicle.radioName,
          score: scores[0].score,
          reasons: scores[0].reasons.slice(0, 3)
        });
      }
    }
  }, [incident, availableVehicles, routes, rankVehicles]);

  const handleAssign = useCallback((vehicleScore: VehicleScore) => {
    const route = routes.get(vehicleScore.vehicle.id!);
    if (route && incident?.id && vehicleScore.vehicle.id) {
      onAssign(vehicleScore.vehicle.id, incident.id, route);
      onClose();
    }
  }, [routes, incident, onAssign, onClose]);

  const handleDeleteIncident = useCallback(async () => {
    if (!incident?.id) return;

    const confirmed = window.confirm(
      `Êtes-vous sûr de vouloir supprimer l'incident #${incident.id} ?\n\nCette action est irréversible.`
    );

    if (!confirmed) return;

    setDeletingIncident(true);
    setError(null);

    try {
      await deleteIncident(incident.id);
      
      if (onIncidentDeleted) {
        onIncidentDeleted();
      }
      
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
    } finally {
      setDeletingIncident(false);
    }
  }, [incident, deleteIncident, onIncidentDeleted, onClose]);

  const handleClose = useCallback(() => {
    setRoutes(new Map());
    setCalculatingVehicles(new Set());
    setVehicleScores([]);
    setBestVehicle(null);
    setError(null);
    setAutoCalculationDone(false);
    setDeletingIncident(false);
    onClose();
  }, [onClose]);

  if (!incident) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3 }
      }}
    >
      <DialogTitle>
        🚨 Affecter un véhicule à l'incident
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Informations incident */}
          <Box>
            <Typography variant="h6" gutterBottom>
              📋 Incident #{incident.id}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Type:</strong> {incident.type || incident.typeIncident?.name || 'Inconnu'}<br/>
              <strong>Position:</strong> {incident.latitude?.toFixed(6)}, {incident.longitude?.toFixed(6)}<br/>
              <strong>Gravité:</strong> {incident.severity || 'Non définie'}
            </Typography>
          </Box>

          <Divider />

          {/* Recommandation automatique avec affectation directe */}
          {bestVehicle && bestVehicle.route && (
            <Alert severity="success" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box flex={1}>
                  <Typography variant="subtitle2" gutterBottom>
                    🎯 <strong>Meilleur véhicule identifié</strong>
                  </Typography>
                  <Typography variant="body2">
                    <strong>{bestVehicle.vehicle.radioName || `Véhicule ${bestVehicle.vehicle.id}`}</strong> 
                    (Score: {bestVehicle.score}/100)
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    • 🚗 Trajet: {bestVehicle.route.info.duration}<br/>
                    • 🚒 Type: {getVehicleTypeLabel(bestVehicle.vehicle.type || '')}<br/>
                    • 🏥 Médicalisé: {(bestVehicle.vehicle.estMedicalise || (bestVehicle.vehicle.type || '').toUpperCase() === 'VSAV') ? 'OUI' : 'NON'}<br/>
                    {bestVehicle.vehicle.waterCapacity && bestVehicle.vehicle.waterCapacity > 0 && 
                      `• 💧 Eau: ${bestVehicle.vehicle.waterCapacity}L\n`}
                  </Typography>
                </Box>
                
                <Button
                  variant="contained"
                  color="success"
                  size="large"
                  startIcon={<StarIcon />}
                  onClick={() => handleAssign(bestVehicle)}
                  sx={{ minWidth: 150, ml: 2 }}
                >
                  AFFECTER
                </Button>
              </Stack>
            </Alert>
          )}

          {/* Message si pas de véhicule adapté */}
          {vehicleScores.length > 0 && (!bestVehicle || !bestVehicle.route || bestVehicle.score < 30) && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                ⚠️ <strong>Aucun véhicule vraiment adapté</strong>
              </Typography>
              <Typography variant="body2">
                Les véhicules disponibles ne sont pas optimaux pour ce type d'incident. 
                Vérifiez les équipements nécessaires ou attendez qu'un véhicule plus adapté soit disponible.
              </Typography>
            </Alert>
          )}

          {/* Indicateur de calcul en cours */}
          {calculatingVehicles.size > 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Box display="flex" alignItems="center" gap={2}>
                <CircularProgress size={20} />
                <Typography variant="body2">
                  🚀 Calcul automatique des trajets en cours... ({calculatingVehicles.size} véhicule{calculatingVehicles.size > 1 ? 's' : ''})
                </Typography>
              </Box>
            </Alert>
          )}

          <Divider />

          {/* Liste des véhicules analysés (optionnel) */}
          <Box>
            <Typography variant="h6" gutterBottom>
              📊 Analyse de tous les véhicules
            </Typography>
            
            {vehicleScores.length === 0 ? (
              <Alert severity="warning">
                Aucun véhicule disponible pour cette affectation.
              </Alert>
            ) : (
              <Stack spacing={1}>
                {vehicleScores.slice(0, 3).map((vehicleScore, index) => (
                  <Card key={vehicleScore.vehicle.id} variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="subtitle2">
                          {vehicleScore.vehicle.radioName || `Véhicule ${vehicleScore.vehicle.id}`}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {getVehicleTypeLabel(vehicleScore.vehicle.type || '')} - 
                          {vehicleScore.route ? ` ${vehicleScore.route.info.duration}` : ' Calcul en cours...'}
                        </Typography>
                        <Typography variant="caption" display="block" color="text.secondary">
                          {vehicleScore.reasons[0]}
                        </Typography>
                      </Box>
                      <Box textAlign="center">
                        <Typography variant="h6" color={index === 0 ? 'success.main' : 'text.secondary'}>
                          {vehicleScore.score}
                        </Typography>
                        <Typography variant="caption">Score</Typography>
                      </Box>
                    </Stack>
                  </Card>
                ))}
                
                {vehicleScores.length > 3 && (
                  <Typography variant="caption" color="text.secondary" textAlign="center">
                    ... et {vehicleScores.length - 3} autre(s) véhicule(s) analysé(s)
                  </Typography>
                )}
              </Stack>
            )}
          </Box>

          {/* Instructions */}
          <Alert severity="info">
            💡 <strong>Affectation automatique intelligente:</strong><br/>
            1. 🚀 <strong>Calcul automatique</strong> de tous les trajets<br/>
            2. 🎯 <strong>Sélection du meilleur véhicule</strong> selon l'incident<br/>
            3. ✅ <strong>Un seul clic "AFFECTER"</strong> pour valider<br/>
            4. 🗑️ <strong>Bouton "Supprimer"</strong> pour annuler l'incident<br/><br/>
            <strong>Critères de sélection :</strong><br/>
            • Spécialisation (eau pour incendies, médicalisé pour urgences)<br/>
            • Rapidité d'intervention<br/>
            • Disponibilité immédiate
          </Alert>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          Annuler
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VehicleAssignmentDialog;