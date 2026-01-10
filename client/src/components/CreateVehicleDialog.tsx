import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Typography,
  Box,
  Stack,
  Alert,
  Chip,
} from '@mui/material';
import { postWithAuth } from '@/lib/fetchWithAuth';
import { getApiUrl } from '@/lib/apiConfig';
import { useCasernes } from './utils/useCasernes';
import type { Vehicle, Caserne } from '@/types/domain';

interface Props {
  open: boolean;
  onClose: () => void;
  onVehicleCreated?: (vehicle: Vehicle) => void;
}

const vehicleTypes = [
  {
    value: 'FOURGON-POMPE-TONNE',
    label: '🚒 Fourgon Pompe Tonne (FPT)',
    waterCapacity: 3000,
    crew: 6,
    equipment: ['WATER_PUMP', 'BREATHING_APPARATUS', 'LADDER']
  },
  {
    value: 'ECHELLE-PIVOTANTE-AUTO',
    label: '🪜 Échelle Pivotante Auto (EPA)',
    waterCapacity: 500,
    crew: 3,
    equipment: ['LADDER', 'CUTTING_TOOLS', 'BREATHING_APPARATUS']
  },
  {
    value: 'VSAV',
    label: '🚑 Véhicule de Secours (VSAV)',
    waterCapacity: 0,
    crew: 3,
    equipment: ['MEDICAL_KIT', 'DEFIBRILLATOR']
  },
  {
    value: 'CAMION-CITERNE-FEUX',
    label: '🚛 Camion Citerne Feux (CCF)',
    waterCapacity: 8000,
    crew: 3,
    equipment: ['WATER_PUMP', 'WATER_TANK']
  },
];

const CreateVehicleDialog: React.FC<Props> = ({
  open,
  onClose,
  onVehicleCreated,
}) => {
  const { casernes } = useCasernes() as { casernes: Caserne[] };

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    licensePlate: '',
    radioName: '',
    barracksId: 0,
    waterCapacity: 0,
    crewSize: 3,
    porteeEchelle: 0,
    estMedicalise: false,
    placesAssis: 2,
    height: 0,
    weight: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedVehicleType = vehicleTypes.find(t => t.value === formData.type);

  const handleTypeChange = (type: string) => {
    const vehicleType = vehicleTypes.find(t => t.value === type);
    if (vehicleType) {
      setFormData(prev => ({
        ...prev,
        type,
        waterCapacity: vehicleType.waterCapacity,
        crewSize: vehicleType.crew,
        name: prev.name || `${type}-${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`,
        radioName: prev.radioName || `${type}-${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`,
        estMedicalise: type === 'VSAV',
        placesAssis: vehicleType.crew,
        porteeEchelle: type === 'ECHELLE-PIVOTANTE-AUTO' ? 30 : 0,
      }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.radioName || !formData.type || !formData.barracksId) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Trouver la caserne sélectionnée pour récupérer sa position
      const selectedCaserne = casernes.find(c => c.id === formData.barracksId);
      if (!selectedCaserne) {
        setError('Caserne sélectionnée introuvable');
        return;
      }

      const vehicleData = {
        barracksId: formData.barracksId,
        licensePlate: formData.licensePlate || `${formData.type.substring(0, 3)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}-69`,
        radioName: formData.radioName,
        type: formData.type,
        waterCapacity: formData.waterCapacity,
        porteeEchelle: formData.porteeEchelle,
        estMedicalise: formData.estMedicalise,
        placesAssis: formData.placesAssis,
        height: formData.height || undefined,
        weight: formData.weight || undefined,
        // Position initiale = position de la caserne
        latitude: selectedCaserne.latitude,
        longitude: selectedCaserne.longitude,
        status: 'CASERNE',
        availability: true,
      };

      console.log('🚒 Création véhicule avec position caserne:', vehicleData);

      const response = await postWithAuth(
        getApiUrl('/api/vehicles'),
        vehicleData
      );

      console.log('✅ Véhicule créé:', response);

      if (onVehicleCreated) {
        onVehicleCreated(response as Vehicle);
      }

      // Reset form
      setFormData({
        name: '',
        type: '',
        licensePlate: '',
        radioName: '',
        barracksId: 0,
        waterCapacity: 0,
        crewSize: 3,
        porteeEchelle: 0,
        estMedicalise: false,
        placesAssis: 2,
        height: 0,
        weight: 0,
      });

      onClose();
    } catch (err) {
      console.error('❌ Erreur création véhicule:', err);
      setError(err instanceof Error ? err.message : 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError(null);
      onClose();
    }
  };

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
      <DialogTitle sx={{ pb: 1 }}>
        🚒 Créer un nouveau véhicule
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Type de véhicule */}
          <FormControl fullWidth>
            <InputLabel>Type de véhicule *</InputLabel>
            <Select
              value={formData.type}
              label="Type de véhicule *"
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              {vehicleTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Informations de base */}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Nom radio *"
              value={formData.radioName}
              onChange={(e) => setFormData(prev => ({ ...prev, radioName: e.target.value }))}
              placeholder="Ex: FOURGON-POMPE-TONNE-01"
              fullWidth
            />
            <TextField
              label="Plaque d'immatriculation"
              value={formData.licensePlate}
              onChange={(e) => setFormData(prev => ({ ...prev, licensePlate: e.target.value }))}
              placeholder="Ex: FPT-001-69"
              fullWidth
            />
          </Stack>

          {/* Caserne d'affectation */}
          <FormControl fullWidth>
            <InputLabel>Caserne d'affectation *</InputLabel>
            <Select
              value={formData.barracksId}
              label="Caserne d'affectation *"
              onChange={(e) => setFormData(prev => ({ ...prev, barracksId: e.target.value as number }))}
            >
              <MenuItem value={0} disabled>
                Sélectionnez une caserne
              </MenuItem>
              {casernes.map((caserne) => (
                <MenuItem key={caserne.id} value={caserne.id}>
                  🏢 {caserne.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Caractéristiques techniques */}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Capacité en eau (L)"
              type="number"
              value={formData.waterCapacity}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                waterCapacity: parseInt(e.target.value) || 0
              }))}
              fullWidth
            />
            <TextField
              label="Places assises"
              type="number"
              value={formData.placesAssis}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                placesAssis: parseInt(e.target.value) || 0
              }))}
              slotProps={{ htmlInput: { min: 1, max: 10 } }}
              fullWidth
            />
          </Stack>

          {formData.type === 'ECHELLE-PIVOTANTE-AUTO' && (
            <TextField
              label="Portée échelle (m)"
              type="number"
              value={formData.porteeEchelle}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                porteeEchelle: parseInt(e.target.value) || 0
              }))}
              fullWidth
            />
          )}

          <Stack direction="row" spacing={2}>
            <TextField
              label="Hauteur (m)"
              type="number"
              value={formData.height}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                height: parseFloat(e.target.value) || 0
              }))}
              slotProps={{ htmlInput: { step: 0.1 } }}
              fullWidth
            />
            <TextField
              label="Poids (tonnes)"
              type="number"
              value={formData.weight}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                weight: parseFloat(e.target.value) || 0
              }))}
              slotProps={{ htmlInput: { step: 0.1 } }}
              fullWidth
            />
          </Stack>

          {/* Options spéciales */}
          <FormControlLabel
            control={
              <Switch
                checked={formData.estMedicalise}
                onChange={(e) => setFormData(prev => ({ ...prev, estMedicalise: e.target.checked }))}
              />
            }
            label="Véhicule médicalisé"
          />

          {/* Aperçu des équipements */}
          {selectedVehicleType && (
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                🛠️ Équipements standard
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {selectedVehicleType.equipment.map((equipment) => (
                  <Chip
                    key={equipment}
                    label={equipment}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Stack>
            </Box>
          )}

          {/* Aperçu */}
          {formData.type && formData.barracksId > 0 && (
            <Box sx={{ p: 2, bgcolor: 'info.50', borderRadius: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                📋 Aperçu du véhicule
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Type:</strong> {selectedVehicleType?.label}<br />
                <strong>Nom radio:</strong> {formData.radioName}<br />
                <strong>Caserne:</strong> {casernes.find(c => c.id === formData.barracksId)?.name}<br />
                <strong>Position initiale:</strong> {(() => {
                  const caserne = casernes.find(c => c.id === formData.barracksId);
                  return caserne ? `${caserne.latitude.toFixed(4)}, ${caserne.longitude.toFixed(4)}` : 'Position caserne';
                })()}<br />
                <strong>Capacité eau:</strong> {formData.waterCapacity}L<br />
                <strong>Places:</strong> {formData.placesAssis} personnes<br />
                {formData.porteeEchelle > 0 && (
                  <>
                    <strong>Portée échelle:</strong> {formData.porteeEchelle}m<br />
                  </>
                )}
                <strong>Médicalisé:</strong> {formData.estMedicalise ? '✅ Oui' : '❌ Non'}<br />
                <strong>Statut initial:</strong> 🏠 CASERNE
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !formData.radioName || !formData.type || !formData.barracksId}
          sx={{ minWidth: 120 }}
        >
          {loading ? 'Création...' : 'Créer le véhicule'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateVehicleDialog;