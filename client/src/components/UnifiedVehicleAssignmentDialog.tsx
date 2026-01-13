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
  Chip,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Route as RouteIcon,
  LocalHospital as MedicalIcon,
  Psychology as BrainIcon,
} from '@mui/icons-material';
import { useRoutes, type CalculatedRoute } from './utils/useRoutes';
import { useIncidentActions } from './utils/useIncidentActions';
import { useVehicleStatus } from './utils/useVehicleStatus';
import { getVehicleTypeLabel } from './utils/vehicleIcons';
import { postWithAuth } from '@/lib/fetchWithAuth';
import { getApiUrl } from '@/lib/apiConfig';
import { analyzeIncidentWithDecisionEngine, normalizeIncidentForAnalysis, normalizeAvailableVehicles, type DecisionEngineResponse } from '@/services/decisionEngine';
import type { Vehicle } from '@/types/domain';
import type { Incident } from '@/types/domain';

interface Props {
  open: boolean;
  onClose: () => void;
  incident: Incident | null;
  availableVehicles: Vehicle[];
  onAssignmentComplete?: () => void;
  onRouteDisplay?: (routes: CalculatedRoute[]) => void;
}

const UnifiedVehicleAssignmentDialog: React.FC<Props> = ({
  open,
  onClose,
  incident,
  availableVehicles,
  onAssignmentComplete,
  onRouteDisplay,
}) => {
  const { calculateRoute } = useRoutes();
  const { updateIncidentStatus } = useIncidentActions();
  const { updateVehicleStatus } = useVehicleStatus();

  const [routes, setRoutes] = useState<Map<number, CalculatedRoute>>(new Map());
  const [calculatingRoutes, setCalculatingRoutes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decisionResult, setDecisionResult] = useState<DecisionEngineResponse | null>(null);
  const [selectedVehicles, setSelectedVehicles] = useState<Set<number>>(new Set());
  const [assigning, setAssigning] = useState(false);
  const [showAllVehicles, setShowAllVehicles] = useState(false);

  // Analyse automatique avec le decision-engine au chargement
  useEffect(() => {
    if (open && incident && availableVehicles.length > 0 && !calculatingRoutes && !decisionResult) {
      console.log('🚀 [DEBUG] Déclenchement useEffect - conditions remplies');

      // Appel direct pour éviter les dépendances de useCallback
      const analyze = async () => {
        console.log('🚀 [DEBUG] Début analyzeWithDecisionEngine');
        console.log('🚀 [DEBUG] Incident:', incident);
        console.log('🚀 [DEBUG] Available vehicles:', availableVehicles);

        if (!incident || incident.latitude == null || incident.longitude == null || !incident.id || !incident.type) {
          console.error('❌ [DEBUG] Incident validation failed: missing required fields');
          setError('Incident missing required fields (id, latitude, longitude, type)');
          return;
        }

        const validVehicles = availableVehicles.filter(v =>
          v.id && v.latitude && v.longitude &&
          (v.status === 'CASERNE' || v.status === 'PATROUILLE')
        );

        console.log('🚀 [DEBUG] Valid vehicles:', validVehicles);

        if (validVehicles.length === 0) {
          console.error('❌ [DEBUG] Aucun véhicule disponible');
          setError('Aucun véhicule disponible avec position valide');
          return;
        }

        setCalculatingRoutes(true);
        setError(null);

        try {
          console.log('🧠 [DEBUG] Appel Decision Engine...');

          // Normalize data for decision engine
          const normalizedIncident = normalizeIncidentForAnalysis(incident);
          const normalizedVehicles = normalizeAvailableVehicles(validVehicles);

          // Appeler le decision-engine
          const result = await analyzeIncidentWithDecisionEngine(normalizedIncident, normalizedVehicles);
          console.log('✅ [DEBUG] Résultat Decision Engine:', result);

          setDecisionResult(result);

          console.log('✅ [DEBUG] Analyse Decision Engine terminée:', {
            vehiculesAnalyses: result.analysis.totalVehiclesAnalyzed,
            meilleurScore: result.recommendedVehicles[0]?.score || 0,
            tempsCalcul: result.analysis.processingTime
          });

          // Calculer les routes pour les 3 meilleurs véhicules (pour l'affichage des infos)
          const topVehicles = result.recommendedVehicles.slice(0, 3);
          console.log('🚀 [DEBUG] Top vehicles pour routes:', topVehicles);

          // Calculer les routes
          if (incident && incident.latitude && incident.longitude) {
            const destination = {
              lat: incident.latitude,
              lng: incident.longitude,
            };

            try {
              const routePromises = topVehicles.map(async (vehicleScore) => {
                try {
                  const vehicle = vehicleScore.vehicle;
                  const origin = {
                    lat: vehicle.latitude,
                    lng: vehicle.longitude,
                  };

                  const route = await calculateRoute(
                    vehicle.id,
                    incident.id!,
                    origin,
                    destination
                  );

                  return { vehicleId: vehicle.id, route };
                } catch (err) {
                  console.error(`❌ Erreur calcul route véhicule ${vehicleScore.vehicle.id}:`, err);
                  return { vehicleId: vehicleScore.vehicle.id, route: null };
                }
              });

              const results = await Promise.all(routePromises);
              const newRoutes = new Map<number, CalculatedRoute>();

              results.forEach(({ vehicleId, route }) => {
                if (route) {
                  newRoutes.set(vehicleId, route);
                }
              });

              setRoutes(newRoutes);
              console.log('✅ [DEBUG] Routes calculées et stockées:', newRoutes.size, 'routes');

              // Ne pas afficher toutes les routes immédiatement
              // L'utilisateur verra seulement les routes des véhicules qu'il sélectionne lors de l'affectation
              console.log('⏳ [DEBUG] Routes prêtes pour affichage au moment de l\'affectation');
            } catch (err: unknown) {
              console.error('❌ Erreur calcul routes:', err);
            }
          }

          // Sélectionner automatiquement le meilleur véhicule
          if (result.recommendedVehicles.length > 0 && result.recommendedVehicles[0].score >= 50) {
            setSelectedVehicles(new Set([result.recommendedVehicles[0].vehicle.id]));
            console.log('✅ [DEBUG] Meilleur véhicule sélectionné automatiquement:', {
              vehicle: result.recommendedVehicles[0].vehicle.radioName || result.recommendedVehicles[0].vehicle.id,
              score: result.recommendedVehicles[0].score
            });
          }

        } catch (err) {
          console.error('❌ [DEBUG] Erreur Decision Engine:', err);
          setError('Erreur lors de l\'analyse avec le moteur de décision: ' + (err instanceof Error ? err.message : 'Erreur inconnue'));
        } finally {
          setCalculatingRoutes(false);
        }
      };

      analyze();
    }
  }, [open, incident, availableVehicles, calculateRoute, decisionResult, calculatingRoutes, onRouteDisplay]); // Dépendances complètes

  const handleVehicleToggle = useCallback((vehicleId: number) => {
    setSelectedVehicles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(vehicleId)) {
        newSet.delete(vehicleId);
      } else {
        newSet.add(vehicleId);
      }
      return newSet;
    });
  }, []);

  const handleClose = useCallback((keepRoutes = false) => {
    // Ne pas effacer les routes si:
    // - keepRoutes = true (après affectation réussie)
    // - incident est EN_COURS (pour qu'elles restent visibles)
    if (!keepRoutes && incident?.status !== 'EN_COURS') {
      setRoutes(new Map());
      if (onRouteDisplay) {
        console.log('🗺️ [DIALOG] Effacement des routes de la carte');
        onRouteDisplay([]); // Effacer les routes de la carte
      }
    } else {
      console.log('🗺️ [DIALOG] Routes conservées (keepRoutes:', keepRoutes, ', status:', incident?.status, ')');
    }

    setDecisionResult(null);
    setSelectedVehicles(new Set());
    setError(null);
    setCalculatingRoutes(false);
    setAssigning(false);
    setShowAllVehicles(false);
    onClose();
  }, [incident, onRouteDisplay, onClose]);

  const handleAssignment = useCallback(async () => {
    if (!incident?.id || selectedVehicles.size === 0) {
      setError('Veuillez sélectionner au moins un véhicule');
      return;
    }

    setAssigning(true);
    setError(null);

    try {
      // 1. Afficher les routes des véhicules sélectionnés sur la carte
      if (onRouteDisplay) {
        const selectedRoutes = Array.from(selectedVehicles)
          .map(vehicleId => routes.get(vehicleId))
          .filter(route => route !== undefined) as CalculatedRoute[];

        console.log('🗺️ Affichage des routes sélectionnées:', selectedRoutes.length);
        onRouteDisplay(selectedRoutes);
      }

      // 2. Créer l'intervention avec les véhicules sélectionnés
      const vehicleIds = Array.from(selectedVehicles);

      await postWithAuth(getApiUrl('/api/interventions'), {
        incident_id: incident.id,
        vehicule_ids: vehicleIds,
        decision_auto: true,
      });

      // 🆕 2.5. Envoyer les routes calculées à l'API pour la simulation Java
      console.log('🔍 [DEBUG] Début envoi routes, vehicleIds:', vehicleIds);
      console.log('🔍 [DEBUG] Routes disponibles:', Array.from(routes.keys()));

      for (const vehicleId of vehicleIds) {
        const route = routes.get(vehicleId);
        console.log(`🔍 [DEBUG] Véhicule ${vehicleId}, route trouvée:`, route ? 'OUI' : 'NON');

        if (route) {
          try {
            const routeData = {
              vehicleId: route.vehicleId,
              incidentId: route.incidentId,
              waypoints: route.waypoints.map(wp => ({
                lat: wp.lat,
                lng: wp.lng
              })),
              distanceMeters: route.info.distanceValue,
              durationSeconds: route.info.durationValue
            };

            console.log(`📤 Envoi route à l'API pour véhicule ${vehicleId}:`, {
              waypoints: routeData.waypoints.length,
              distance: `${(routeData.distanceMeters / 1000).toFixed(2)} km`,
              duration: `${Math.round(routeData.durationSeconds / 60)} min`,
              url: getApiUrl(`/api/vehicles/${vehicleId}/route`)
            });

            const response = await postWithAuth(getApiUrl(`/api/vehicles/${vehicleId}/route`), routeData);
            console.log(`✅ Route envoyée pour véhicule ${vehicleId}:`, response);
          } catch (err) {
            console.error(`❌ Erreur envoi route pour véhicule ${vehicleId}:`, err);
          }
        } else {
          console.warn(`⚠️ Pas de route calculée pour véhicule ${vehicleId}`);
        }
      }

      // 3. Mettre à jour le statut de l'incident à "EN_COURS"
      await updateIncidentStatus(incident.id, 'EN_COURS');

      // 4. Mettre à jour le statut des véhicules à "EN_ROUTE"
      const statusPromises = vehicleIds.map(vehicleId =>
        updateVehicleStatus(vehicleId, 'EN_ROUTE')
      );
      await Promise.all(statusPromises);

      // 5. Sauvegarder les affectations dans localStorage pour pouvoir libérer les véhicules plus tard
      try {
        const assignments = JSON.parse(localStorage.getItem('sdmis_vehicle_assignments') || '{}');
        assignments[incident.id] = vehicleIds;
        localStorage.setItem('sdmis_vehicle_assignments', JSON.stringify(assignments));
        console.log(`💾 Affectations sauvegardées: incident ${incident.id} → ${vehicleIds.length} véhicule(s)`);
      } catch (err) {
        console.error('❌ Erreur sauvegarde affectations:', err);
      }

      console.log(`✅ Affectation réussie: ${vehicleIds.length} véhicule(s) affecté(s) à l'incident ${incident.id}`);

      if (onAssignmentComplete) {
        onAssignmentComplete();
      }

      // Reset states but KEEP routes displayed
      setDecisionResult(null);
      setSelectedVehicles(new Set());
      setError(null);
      setCalculatingRoutes(false);
      setAssigning(false);
      setShowAllVehicles(false);

      // Close dialog but keep routes (keepRoutes = true)
      handleClose(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'affectation');
      console.error('❌ Erreur affectation:', err);
    } finally {
      setAssigning(false);
    }
  }, [handleClose, incident, selectedVehicles, routes, onRouteDisplay, updateIncidentStatus, updateVehicleStatus, onAssignmentComplete]);

  const getIncidentRequirements = useCallback(() => {
    if (!decisionResult) return null;

    const requirements = [];

    if (decisionResult.requirements.besoinEau > 0) {
      requirements.push(`💧 ${decisionResult.requirements.besoinEau}L d'eau`);
    }
    if (decisionResult.requirements.besoinEchelle) {
      requirements.push('🪜 Échelle requise');
    }
    if (decisionResult.requirements.besoinMedecin) {
      requirements.push('🏥 Véhicule médicalisé');
    }

    return requirements;
  }, [decisionResult]);

  if (!incident) return null;

  const displayedVehicles = decisionResult ?
    (showAllVehicles ? decisionResult.recommendedVehicles : decisionResult.recommendedVehicles.slice(0, 3)) :
    [];
  const requirements = getIncidentRequirements();

  return (
    <Dialog
      open={open}
      onClose={() => handleClose(false)}
      maxWidth="lg"
      fullWidth
      slotProps={{
        paper: { sx: { borderRadius: 3, maxHeight: '90vh' } }
      }}
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={2}>
          <BrainIcon color="primary" />
          <Box>
            <Typography variant="h6">
              Analyse intelligente - Incident #{incident.id}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {incident.type || incident.typeIncident?.name || 'Type inconnu'} -
              Gravité: {incident.severity || 'Non définie'}
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Informations incident et besoins */}
          <Card variant="outlined" sx={{ p: 2 }}>
            <Stack direction="row" spacing={3}>
              <Box flex={1}>
                <Typography variant="subtitle2" gutterBottom>
                  📍 Localisation
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {incident.latitude?.toFixed(6)}, {incident.longitude?.toFixed(6)}
                </Typography>
              </Box>

              {requirements && requirements.length > 0 && (
                <Box flex={1}>
                  <Typography variant="subtitle2" gutterBottom>
                    🎯 Besoins analysés par l'IA
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {requirements.map((req, index) => (
                      <Chip key={index} label={req} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Box>
              )}

              {decisionResult && (
                <Box flex={1}>
                  <Typography variant="subtitle2" gutterBottom>
                    📊 Analyse
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {decisionResult.analysis.totalVehiclesAnalyzed} véhicules analysés<br />
                    Temps: {decisionResult.analysis.processingTime}ms
                  </Typography>
                </Box>
              )}
            </Stack>
          </Card>

          {/* Indicateur de calcul */}
          {calculatingRoutes && (
            <Alert severity="info">
              <Box display="flex" alignItems="center" gap={2}>
                <CircularProgress size={20} />
                <Typography variant="body2">
                  🧠 Analyse intelligente en cours... (Decision Engine + calcul des trajets)
                </Typography>
              </Box>
            </Alert>
          )}

          {/* Véhicules recommandés par le Decision Engine */}
          {!calculatingRoutes && decisionResult && decisionResult.recommendedVehicles.length > 0 && (
            <>
              <Box>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography variant="h6">
                    🎯 Recommandations IA ({decisionResult.recommendedVehicles.length})
                  </Typography>
                  {decisionResult.recommendedVehicles.length > 3 && (
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setShowAllVehicles(!showAllVehicles)}
                    >
                      {showAllVehicles ? 'Voir moins' : 'Voir tous'}
                    </Button>
                  )}
                </Stack>

                <Stack spacing={2}>
                  {displayedVehicles.map((vehicleScore, index) => {
                    const route = routes.get(vehicleScore.vehicle.id);
                    const isSelected = selectedVehicles.has(vehicleScore.vehicle.id);
                    const isRecommended = index === 0 && vehicleScore.score >= 70;

                    return (
                      <Card
                        key={vehicleScore.vehicle.id}
                        variant="outlined"
                        sx={{
                          p: 2,
                          border: isSelected ? 2 : 1,
                          borderColor: isSelected ? 'primary.main' : 'divider',
                          bgcolor: isRecommended ? 'success.50' : 'background.paper',
                          '&:hover': { bgcolor: 'grey.50' }
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={isSelected}
                                onChange={() => handleVehicleToggle(vehicleScore.vehicle.id)}
                              />
                            }
                            label=""
                            sx={{ m: 0 }}
                          />

                          <Box flex={1}>
                            <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                              <Typography variant="subtitle2">
                                {vehicleScore.vehicle.radioName || `Véhicule ${vehicleScore.vehicle.id}`}
                              </Typography>
                              {isRecommended && (
                                <Chip
                                  label="RECOMMANDÉ IA"
                                  size="small"
                                  color="success"
                                  icon={<BrainIcon />}
                                />
                              )}
                              {(vehicleScore.vehicle.estMedicalise ||
                                (vehicleScore.vehicle.type || '').toUpperCase() === 'VSAV') && (
                                  <Chip
                                    label="MÉDICALISÉ"
                                    size="small"
                                    color="info"
                                    icon={<MedicalIcon />}
                                  />
                                )}
                            </Stack>

                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {getVehicleTypeLabel(vehicleScore.vehicle.type || '')} •
                              {vehicleScore.vehicle.status} •
                              {vehicleScore.vehicle.waterCapacity ? `${vehicleScore.vehicle.waterCapacity}L eau` : 'Pas d\'eau'}
                            </Typography>

                            <Stack direction="row" alignItems="center" spacing={2}>
                              {route && (
                                <Box display="flex" alignItems="center" gap={1}>
                                  <RouteIcon fontSize="small" color="action" />
                                  <Typography variant="body2">
                                    {route.info.duration} ({route.info.distance})
                                  </Typography>
                                </Box>
                              )}
                              <Typography variant="body2" color="text.secondary">
                                Distance: {vehicleScore.distance.toFixed(1)}km •
                                Temps: {vehicleScore.travelTime.toFixed(0)}min
                              </Typography>
                            </Stack>

                            <Typography variant="caption" color="text.secondary">
                              {vehicleScore.reasons[0]}
                            </Typography>
                          </Box>

                          <Box textAlign="center" minWidth={80}>
                            <Typography
                              variant="h6"
                              color={vehicleScore.score >= 70 ? 'success.main' :
                                vehicleScore.score >= 50 ? 'warning.main' : 'error.main'}
                            >
                              {vehicleScore.score}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Score IA
                            </Typography>
                          </Box>
                        </Stack>
                      </Card>
                    );
                  })}
                </Stack>
              </Box>
            </>
          )}

          {/* Message si aucun véhicule */}
          {!calculatingRoutes && (!decisionResult || decisionResult.recommendedVehicles.length === 0) && (
            <Alert severity="warning">
              <Typography variant="subtitle2" gutterBottom>
                ⚠️ Aucun véhicule adapté trouvé
              </Typography>
              <Typography variant="body2">
                Le moteur de décision n'a trouvé aucun véhicule adapté à cet incident.
                Vérifiez que des véhicules sont disponibles et correctement équipés.
              </Typography>
            </Alert>
          )}

          {/* Résumé de l'affectation */}
          {selectedVehicles.size > 0 && (
            <Alert severity="info">
              <Typography variant="subtitle2" gutterBottom>
                📋 Résumé de l'affectation IA
              </Typography>
              <Typography variant="body2">
                • <strong>{selectedVehicles.size}</strong> véhicule(s) sélectionné(s) par l'IA<br />
                • L'incident passera en statut <strong>"EN_COURS"</strong><br />
                • Les véhicules passeront en statut <strong>"EN_ROUTE"</strong><br />
                • Les trajets seront affichés sur la carte
              </Typography>
            </Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={() => handleClose(false)} disabled={assigning}>
          Annuler
        </Button>

        <Button
          variant="contained"
          color="primary"
          size="large"
          startIcon={assigning ? <CircularProgress size={20} /> : <BrainIcon />}
          onClick={handleAssignment}
          disabled={selectedVehicles.size === 0 || assigning || calculatingRoutes}
          sx={{ minWidth: 150 }}
        >
          {assigning ? 'Affectation...' : `AFFECTER IA (${selectedVehicles.size})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UnifiedVehicleAssignmentDialog;