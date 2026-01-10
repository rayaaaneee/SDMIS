import React, { useState, useCallback } from 'react';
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
  CardContent,
  Chip,
  IconButton,
  Alert,
  Divider,
} from '@mui/material';
import {
  DirectionsCar as CarIcon,
  PlayArrow as PatrolIcon,
  Home as HomeIcon,
  Build as MaintenanceIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { getVehicleTypeLabel, getVehicleStatusColor } from './utils/vehicleIcons';
import { useVehicleStatus } from './utils/useVehicleStatus';
import type { Vehicle } from './utils/useVehicles';
import type { Caserne } from './utils/useCasernes';

interface Props {
  open: boolean;
  onClose: () => void;
  caserne: Caserne | null;
  vehicles: Vehicle[];
  onVehicleUpdate: () => void;
  onVehicleToPatrol: (vehicle: Vehicle) => void;
}

const VehicleStatusCard: React.FC<{
  vehicle: Vehicle;
  caserne: Caserne;
  onStatusChange: (vehicle: Vehicle, newStatus: string) => void;
  onToPatrol: (vehicle: Vehicle) => void;
}> = ({ vehicle, caserne, onStatusChange, onToPatrol }) => {
  const [loading, setLoading] = useState(false);
  const { returnVehicleToBarracks, setVehicleMaintenance } = useVehicleStatus();

  const handleStatusChange = async (newStatus: string) => {
    if (!vehicle.id) return;
    
    setLoading(true);
    try {
      if (newStatus === 'CASERNE') {
        await returnVehicleToBarracks(vehicle, {
          lat: caserne.latitude,
          lng: caserne.longitude
        });
      } else if (newStatus === 'MAINTENANCE') {
        await setVehicleMaintenance(vehicle.id);
      }
      
      onStatusChange(vehicle, newStatus);
    } catch (error) {
      console.error('Erreur changement statut:', error);
    } finally {
      setLoading(false);
    }
  };

  const isInBarracks = vehicle.status === 'CASERNE';
  const canPatrol = isInBarracks && vehicle.availability;
  const statusColor = getVehicleStatusColor(vehicle.status || '', vehicle.availability || false);

  return (
    <Card variant="outlined" sx={{ mb: 1 }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box flex={1}>
            <Typography variant="subtitle2" fontWeight={600}>
              <CarIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: 16 }} />
              {vehicle.radioName || `Véhicule ${vehicle.id}`}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {getVehicleTypeLabel(vehicle.type || '')}
            </Typography>
            {vehicle.waterCapacity && vehicle.waterCapacity > 0 && (
              <Typography variant="caption" color="primary.main" display="block">
                💧 {vehicle.waterCapacity}L
              </Typography>
            )}
          </Box>

          <Stack direction="column" spacing={1} alignItems="flex-end">
            <Chip
              label={vehicle.status || 'Inconnu'}
              size="small"
              sx={{
                bgcolor: statusColor,
                color: 'white',
                fontSize: '0.7rem',
                fontWeight: 600,
              }}
            />

            <Stack direction="row" spacing={0.5}>
              {canPatrol && (
                <IconButton
                  size="small"
                  onClick={() => onToPatrol(vehicle)}
                  disabled={loading}
                  sx={{ 
                    bgcolor: 'success.main', 
                    color: 'white',
                    '&:hover': { bgcolor: 'success.dark' }
                  }}
                >
                  <PatrolIcon fontSize="small" />
                </IconButton>
              )}

              {vehicle.status === 'PATROUILLE' && (
                <IconButton
                  size="small"
                  onClick={() => handleStatusChange('CASERNE')}
                  disabled={loading}
                  sx={{ 
                    bgcolor: 'primary.main', 
                    color: 'white',
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                >
                  <HomeIcon fontSize="small" />
                </IconButton>
              )}

              {(vehicle.status === 'CASERNE' || vehicle.status === 'PATROUILLE') && (
                <IconButton
                  size="small"
                  onClick={() => handleStatusChange('MAINTENANCE')}
                  disabled={loading}
                  sx={{ 
                    bgcolor: 'warning.main', 
                    color: 'white',
                    '&:hover': { bgcolor: 'warning.dark' }
                  }}
                >
                  <MaintenanceIcon fontSize="small" />
                </IconButton>
              )}
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

const BarracksDialog: React.FC<Props> = ({
  open,
  onClose,
  caserne,
  vehicles,
  onVehicleUpdate,
  onVehicleToPatrol,
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleVehicleStatusChange = useCallback((vehicle: Vehicle, newStatus: string) => {
    console.log(`Véhicule ${vehicle.radioName} → ${newStatus}`);
    onVehicleUpdate();
  }, [onVehicleUpdate]);

  const handleVehicleToPatrol = useCallback((vehicle: Vehicle) => {
    onVehicleToPatrol(vehicle);
    onClose();
  }, [onVehicleToPatrol, onClose]);

  if (!caserne) return null;

  const caserneVehicles = vehicles.filter(v => v.barracksId === caserne.id);
  const vehiclesInBarracks = caserneVehicles.filter(v => v.status === 'CASERNE');
  const vehiclesOnPatrol = caserneVehicles.filter(v => v.status === 'PATROUILLE');
  const vehiclesOnMission = caserneVehicles.filter(v => 
    v.status === 'EN_ROUTE' || v.status === 'SUR_INTERVENTION'
  );
  const vehiclesInMaintenance = caserneVehicles.filter(v => v.status === 'MAINTENANCE');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3 }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6">
              🏢 {caserne.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              📍 {caserne.latitude.toFixed(6)}, {caserne.longitude.toFixed(6)}
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Statistiques */}
          <Box>
            <Typography variant="subtitle1" gutterBottom fontWeight={600}>
              📊 État des véhicules ({caserneVehicles.length} total)
            </Typography>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <Chip 
                label={`🏠 En caserne: ${vehiclesInBarracks.length}`} 
                color="primary" 
                variant="outlined" 
              />
              <Chip 
                label={`🚓 En patrouille: ${vehiclesOnPatrol.length}`} 
                color="success" 
                variant="outlined" 
              />
              <Chip 
                label={`🚨 En mission: ${vehiclesOnMission.length}`} 
                color="error" 
                variant="outlined" 
              />
              <Chip 
                label={`🔧 Maintenance: ${vehiclesInMaintenance.length}`} 
                color="warning" 
                variant="outlined" 
              />
            </Stack>
          </Box>

          <Divider />

          {/* Véhicules en caserne */}
          {vehiclesInBarracks.length > 0 && (
            <Box>
              <Typography variant="subtitle2" color="primary.main" gutterBottom fontWeight={600}>
                🏠 Véhicules en caserne ({vehiclesInBarracks.length})
              </Typography>
              {vehiclesInBarracks.map((vehicle) => (
                <VehicleStatusCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  caserne={caserne}
                  onStatusChange={handleVehicleStatusChange}
                  onToPatrol={handleVehicleToPatrol}
                />
              ))}
            </Box>
          )}

          {/* Véhicules en patrouille */}
          {vehiclesOnPatrol.length > 0 && (
            <Box>
              <Typography variant="subtitle2" color="success.main" gutterBottom fontWeight={600}>
                🚓 Véhicules en patrouille ({vehiclesOnPatrol.length})
              </Typography>
              {vehiclesOnPatrol.map((vehicle) => (
                <VehicleStatusCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  caserne={caserne}
                  onStatusChange={handleVehicleStatusChange}
                  onToPatrol={handleVehicleToPatrol}
                />
              ))}
            </Box>
          )}

          {/* Véhicules en mission */}
          {vehiclesOnMission.length > 0 && (
            <Box>
              <Typography variant="subtitle2" color="error.main" gutterBottom fontWeight={600}>
                🚨 Véhicules en mission ({vehiclesOnMission.length})
              </Typography>
              {vehiclesOnMission.map((vehicle) => (
                <VehicleStatusCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  caserne={caserne}
                  onStatusChange={handleVehicleStatusChange}
                  onToPatrol={handleVehicleToPatrol}
                />
              ))}
            </Box>
          )}

          {/* Véhicules en maintenance */}
          {vehiclesInMaintenance.length > 0 && (
            <Box>
              <Typography variant="subtitle2" color="warning.main" gutterBottom fontWeight={600}>
                🔧 Véhicules en maintenance ({vehiclesInMaintenance.length})
              </Typography>
              {vehiclesInMaintenance.map((vehicle) => (
                <VehicleStatusCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  caserne={caserne}
                  onStatusChange={handleVehicleStatusChange}
                  onToPatrol={handleVehicleToPatrol}
                />
              ))}
            </Box>
          )}

          {caserneVehicles.length === 0 && (
            <Alert severity="info">
              Aucun véhicule affecté à cette caserne.
            </Alert>
          )}

          {/* Instructions */}
          <Alert severity="info">
            💡 <strong>Actions disponibles:</strong><br/>
            • ▶️ <strong>Patrouille</strong>: Sortir le véhicule pour patrouiller<br/>
            • 🏠 <strong>Retour</strong>: Ramener le véhicule en caserne<br/>
            • 🔧 <strong>Maintenance</strong>: Mettre le véhicule hors service
          </Alert>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BarracksDialog;