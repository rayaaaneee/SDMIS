import React, { useState } from 'react';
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
  Alert,
} from '@mui/material';
import {
  KeyboardArrowDown as ArrowDownIcon,
  MyLocation as LocationIcon,
  Edit as EditIcon,
  Build as FixIcon,
} from '@mui/icons-material';
import { getVehicleTypeLabel, getVehicleStatusColor } from './utils/vehicleIcons';
import { useVehicleInitialization } from './utils/useVehicleInitialization';
import type { Vehicle } from './utils/useVehicles';
import type { Caserne } from './utils/useCasernes';

interface Props {
  vehicles: Vehicle[];
  casernes: Caserne[];
  onVehicleSelect: (vehicle: Vehicle) => void;
  onVehiclePosition: (vehicle: Vehicle) => void;
  onVehicleUpdate: () => void;
  selectedVehicle?: Vehicle | null;
}

const VehicleCard: React.FC<{
  vehicle: Vehicle;
  onSelect: (vehicle: Vehicle) => void;
  onPosition: (vehicle: Vehicle) => void;
  isSelected: boolean;
}> = ({ vehicle, onSelect, onPosition, isSelected }) => {
  const isAvailable = vehicle.availability || vehicle.available;
  const statusColor = getVehicleStatusColor(vehicle.status || '', isAvailable || false);

  return (
    <Card
      variant="outlined"
      sx={{
        cursor: 'pointer',
        position: 'relative',
        border: isSelected ? '2px solid' : '1px solid',
        borderColor: isSelected ? 'primary.main' : 'divider',
        bgcolor: isSelected ? 'primary.50' : 'background.paper',
        '&:hover': {
          backgroundColor: isSelected ? 'primary.100' : 'grey.50',
        },
      }}
      onClick={() => onSelect(vehicle)}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack spacing={0.5} flex={1}>
            <Typography variant="body2" fontWeight={500}>
              {vehicle.radioName || `Véhicule ${vehicle.id}`}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {getVehicleTypeLabel(vehicle.type || '')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {vehicle.latitude && vehicle.longitude
                ? `📍 ${vehicle.latitude.toFixed(4)}, ${vehicle.longitude.toFixed(4)}`
                : '📍 Position inconnue'
              }
            </Typography>
          </Stack>

          <Stack direction="column" spacing={0.5} alignItems="flex-end">
            <Chip
              label={vehicle.status || 'Inconnu'}
              size="small"
              sx={{
                bgcolor: statusColor,
                color: 'white',
                fontSize: '0.7rem',
              }}
            />
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onPosition(vehicle);
              }}
              sx={{ p: 0.5 }}
            >
              <LocationIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>

        {vehicle.waterCapacity && vehicle.waterCapacity > 0 && (
          <Typography variant="caption" color="primary.main">
            💧 {vehicle.waterCapacity}L
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

const VehiclesSidebar: React.FC<Props> = ({
  vehicles,
  casernes,
  onVehicleSelect,
  onVehiclePosition,
  onVehicleUpdate,
  selectedVehicle,
}) => {
  const [open, setOpen] = useState(false);
  const [fixing, setFixing] = useState(false);
  const { initializeAllVehiclesInBarracks } = useVehicleInitialization();

  const availableVehicles = vehicles.filter(v => v.availability || v.available);
  const unavailableVehicles = vehicles.filter(v => !(v.availability || v.available));
  const vehiclesWithoutPosition = vehicles.filter(v => !v.latitude || !v.longitude);

  const handleFixPositions = async () => {
    setFixing(true);
    try {
      const result = await initializeAllVehiclesInBarracks(vehiclesWithoutPosition, casernes);
      console.log(`✅ Positions corrigées: ${result.success} succès, ${result.errors} erreurs`);
      onVehicleUpdate();
    } catch (error) {
      console.error('❌ Erreur correction positions:', error);
    } finally {
      setFixing(false);
    }
  };

  if (!open) {
    return (
      <Box
        sx={{
          position: 'absolute',
          left: 16,
          bottom: 25,
          zIndex: 1300,
        }}
      >
        <Button
          variant="contained"
          onClick={() => setOpen(true)}
          startIcon={<EditIcon />}
        >
          Véhicules ({vehicles.length})
        </Button>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'absolute',
        left: 16,
        bottom: 16,
        zIndex: 1300,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          width: 320,
          maxHeight: '70vh',
          borderRadius: 3,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <Typography variant="h6" component="h3">
            🚒 Véhicules
          </Typography>
          <IconButton
            size="small"
            onClick={() => setOpen(false)}
            sx={{ color: 'inherit' }}
          >
            <ArrowDownIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ p: 2, overflowY: 'auto' }}>
          {/* Alerte véhicules sans position */}
          {vehiclesWithoutPosition.length > 0 && (
            <Alert 
              severity="warning" 
              sx={{ mb: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  startIcon={<FixIcon />}
                  onClick={handleFixPositions}
                  disabled={fixing}
                >
                  {fixing ? 'Correction...' : 'Corriger'}
                </Button>
              }
            >
              {vehiclesWithoutPosition.length} véhicule(s) sans position GPS
            </Alert>
          )}

          {/* Available vehicles */}
          <Box mb={2}>
            <Typography
              variant="subtitle2"
              color="success.main"
              sx={{ mb: 1, fontWeight: 600 }}
            >
              ✅ Disponibles ({availableVehicles.length})
            </Typography>
            <Stack spacing={1}>
              {availableVehicles.length === 0 ? (
                <Typography variant="caption" color="text.secondary">
                  Aucun véhicule disponible
                </Typography>
              ) : (
                availableVehicles.map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    onSelect={onVehicleSelect}
                    onPosition={onVehiclePosition}
                    isSelected={selectedVehicle?.id === vehicle.id}
                  />
                ))
              )}
            </Stack>
          </Box>

          {/* Unavailable vehicles */}
          {unavailableVehicles.length > 0 && (
            <Box>
              <Typography
                variant="subtitle2"
                color="error.main"
                sx={{ mb: 1, fontWeight: 600 }}
              >
                ❌ Indisponibles ({unavailableVehicles.length})
              </Typography>
              <Stack spacing={1}>
                {unavailableVehicles.map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    onSelect={onVehicleSelect}
                    onPosition={onVehiclePosition}
                    isSelected={selectedVehicle?.id === vehicle.id}
                  />
                ))}
              </Stack>
            </Box>
          )}

          {vehicles.length === 0 && (
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Aucun véhicule créé
            </Typography>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default VehiclesSidebar;