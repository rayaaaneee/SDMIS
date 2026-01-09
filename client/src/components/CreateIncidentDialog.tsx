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
  Slider,
  Typography,
  Box,
  Stack,
  Alert,
} from '@mui/material';
import { postWithAuth } from '@/lib/fetchWithAuth';
import { getApiUrl } from '@/lib/apiConfig';

interface Props {
  open: boolean;
  onClose: () => void;
  initialPosition?: {
    lat: number;
    lng: number;
  };
  onIncidentCreated?: (incident: any) => void;
}

const incidentTypes = [
  { value: 'fire', label: '🔥 Incendie', category: 'fire' },
  { value: 'building_fire', label: '🏢 Feu d\'immeuble', category: 'fire' },
  { value: 'malaise', label: '🤒 Malaise', category: 'medical' },
  { value: 'medical_emergency', label: '🚑 Urgence médicale', category: 'medical' },
  { value: 'car_accident', label: '🚗 Accident de la route', category: 'accident' },
  { value: 'rescue', label: '🆘 Sauvetage', category: 'rescue' },
  { value: 'hazmat', label: '☢️ Matières dangereuses', category: 'hazmat' },
];

const severityLabels = {
  1: 'Faible',
  2: 'Modéré', 
  3: 'Élevé',
  4: 'Critique',
};

const CreateIncidentDialog: React.FC<Props> = ({
  open,
  onClose,
  initialPosition,
  onIncidentCreated,
}) => {
  const [formData, setFormData] = useState({
    type: '',
    latitude: initialPosition?.lat || 45.764043,
    longitude: initialPosition?.lng || 4.835659,
    severity: 2,
    description: '',
  });

  // Mettre à jour les coordonnées quand initialPosition change
  React.useEffect(() => {
    if (initialPosition) {
      setFormData(prev => ({
        ...prev,
        latitude: initialPosition.lat,
        longitude: initialPosition.lng,
      }));
    }
  }, [initialPosition]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!formData.type) {
      setError('Veuillez sélectionner un type d\'incident');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Calculer automatiquement les besoins selon le type d'incident
      const calculateRequirements = (type: string) => {
        const t = type.toLowerCase();
        
        if (t.includes('fire') || t.includes('feu') || t.includes('incendie')) {
          return {
            besoinEau: formData.severity >= 3 ? 3000 : 1500, // Plus de gravité = plus d'eau
            besoinEchelle: t.includes('building') || t.includes('immeuble'),
            besoinMedecin: false
          };
        } else if (t.includes('malaise') || t.includes('medical') || t.includes('urgence')) {
          return {
            besoinEau: 0,
            besoinEchelle: false,
            besoinMedecin: true
          };
        } else if (t.includes('accident') || t.includes('sauvetage')) {
          return {
            besoinEau: 500, // Un peu d'eau pour nettoyer
            besoinEchelle: true, // Souvent besoin d'échelle pour sauvetage
            besoinMedecin: true // Souvent des blessés
          };
        } else if (t.includes('hazmat') || t.includes('dangereuses')) {
          return {
            besoinEau: 2000, // Beaucoup d'eau pour diluer
            besoinEchelle: false,
            besoinMedecin: true // Risque d'intoxication
          };
        } else {
          return {
            besoinEau: 1000,
            besoinEchelle: false,
            besoinMedecin: false
          };
        }
      };

      const requirements = calculateRequirements(formData.type);

      const incidentData = {
        type: formData.type,
        latitude: formData.latitude,
        longitude: formData.longitude,
        severity: formData.severity,
        status: 'NEW',
        description: formData.description || `Incident ${formData.type}`,
        // Ajouter les besoins calculés
        besoinEau: requirements.besoinEau,
        besoinEchelle: requirements.besoinEchelle,
        besoinMedecin: requirements.besoinMedecin,
      };

      console.log('🚨 Création incident avec besoins:', incidentData);

      const response = await postWithAuth(
        getApiUrl('/api/incidents'),
        incidentData
      );

      console.log('✅ Incident créé:', response);

      if (onIncidentCreated) {
        onIncidentCreated(response);
      }

      // Reset form
      setFormData({
        type: '',
        latitude: initialPosition?.lat || 45.764043,
        longitude: initialPosition?.lng || 4.835659,
        severity: 2,
        description: '',
      });

      onClose();
    } catch (err) {
      console.error('❌ Erreur création incident:', err);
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

  const selectedIncidentType = incidentTypes.find(t => t.value === formData.type);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3 }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        🚨 Créer un nouvel incident
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Type d'incident */}
          <FormControl fullWidth>
            <InputLabel>Type d'incident</InputLabel>
            <Select
              value={formData.type}
              label="Type d'incident"
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
            >
              {incidentTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Coordonnées */}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Latitude"
              type="number"
              value={formData.latitude}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                latitude: parseFloat(e.target.value) || 0 
              }))}
              slotProps={{ htmlInput: { step: 0.000001 } }}
              fullWidth
            />
            <TextField
              label="Longitude"
              type="number"
              value={formData.longitude}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                longitude: parseFloat(e.target.value) || 0 
              }))}
              slotProps={{ htmlInput: { step: 0.000001 } }}
              fullWidth
            />
          </Stack>

          {/* Gravité */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Gravité: {severityLabels[formData.severity as keyof typeof severityLabels]}
            </Typography>
            <Slider
              value={formData.severity}
              onChange={(_, value) => setFormData(prev => ({ 
                ...prev, 
                severity: value as number 
              }))}
              min={1}
              max={4}
              step={1}
              marks={Object.entries(severityLabels).map(([value, label]) => ({
                value: parseInt(value),
                label,
              }))}
              valueLabelDisplay="off"
            />
          </Box>

          {/* Description */}
          <TextField
            label="Description (optionnelle)"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder={selectedIncidentType ? 
              `Décrivez les détails de cet ${selectedIncidentType.label.toLowerCase()}...` : 
              'Décrivez l\'incident...'
            }
            fullWidth
          />

          {/* Aperçu */}
          {formData.type && (
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Aperçu
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Type:</strong> {selectedIncidentType?.label}<br/>
                <strong>Position:</strong> {formData.latitude.toFixed(6)}, {formData.longitude.toFixed(6)}<br/>
                <strong>Gravité:</strong> {severityLabels[formData.severity as keyof typeof severityLabels]}<br/>
                {formData.description && (
                  <>
                    <strong>Description:</strong> {formData.description}<br/>
                  </>
                )}
              </Typography>
              
              {/* Besoins calculés automatiquement */}
              <Box sx={{ mt: 1, p: 1, bgcolor: 'info.50', borderRadius: 1 }}>
                <Typography variant="caption" fontWeight="bold" color="info.main">
                  Besoins automatiques:
                </Typography>
                <Typography variant="caption" display="block" color="text.secondary">
                  {(() => {
                    const t = formData.type.toLowerCase();
                    if (t.includes('fire') || t.includes('feu') || t.includes('incendie')) {
                      const eau = formData.severity >= 3 ? 3000 : 1500;
                      const echelle = t.includes('building') || t.includes('immeuble');
                      return `💧 ${eau}L d'eau ${echelle ? '• 🪜 Échelle' : ''} • 🚒 Véhicules incendie`;
                    } else if (t.includes('malaise') || t.includes('medical') || t.includes('urgence')) {
                      return '🏥 Véhicule médicalisé • 🚑 Urgence médicale';
                    } else if (t.includes('accident') || t.includes('sauvetage')) {
                      return '💧 500L d\'eau • 🪜 Échelle • 🏥 Médical • 🚒 Sauvetage';
                    } else if (t.includes('hazmat') || t.includes('dangereuses')) {
                      return '💧 2000L d\'eau • 🏥 Médical • ☢️ Matières dangereuses';
                    } else {
                      return '💧 1000L d\'eau • 🚒 Véhicule standard';
                    }
                  })()}
                </Typography>
              </Box>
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
          disabled={loading || !formData.type}
          sx={{ minWidth: 120 }}
        >
          {loading ? 'Création...' : 'Créer l\'incident'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateIncidentDialog;