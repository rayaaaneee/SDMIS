// Service pour communiquer avec le moteur de décision SDMIS

export interface DecisionEngineIncident {
  id: string;
  type: 'FIRE' | 'MEDICAL' | 'ACCIDENT' | 'RESCUE' | 'HAZMAT';
  gravity: number;
  location: {
    latitude: number;
    longitude: number;
  };
  description: string;
  timestamp?: string;
}

export interface VehicleRecommendation {
  vehicleId: string;
  vehicleType: string;
  caserne: string;
  score: number;
  estimatedArrivalTime: string;
  route: {
    distance: number;
    duration: number;
    viaWaterPoint?: string;
  };
  waterRefillNeeded: boolean;
}

export interface RejectedVehicle {
  vehicleId: string;
  vehicleType: string;
  reason: string;
}

export interface DecisionResult {
  success: boolean;
  result?: {
    incident: DecisionEngineIncident;
    selectedVehicles: VehicleRecommendation[];
    rejectedVehicles: RejectedVehicle[];
    calculationTime: number;
  };
  error?: string;
  message?: string;
}

const DECISION_ENGINE_URL = 'http://localhost:3001/api';

/**
 * Mappe les types d'incidents du front vers le moteur de décision
 */
function mapIncidentType(type: string): DecisionEngineIncident['type'] {
  const normalizedType = type.toLowerCase();
  
  if (normalizedType.includes('fire') || normalizedType.includes('feu') || normalizedType.includes('incendie')) {
    return 'FIRE';
  }
  if (normalizedType.includes('medical') || normalizedType.includes('médical') || normalizedType.includes('malaise')) {
    return 'MEDICAL';
  }
  if (normalizedType.includes('accident') || normalizedType.includes('route')) {
    return 'ACCIDENT';
  }
  if (normalizedType.includes('sauvetage') || normalizedType.includes('rescue')) {
    return 'RESCUE';
  }
  if (normalizedType.includes('chimique') || normalizedType.includes('hazmat')) {
    return 'HAZMAT';
  }
  
  return 'FIRE'; // Par défaut
}

/**
 * Appelle le moteur de décision pour analyser un incident
 */
export async function analyzeIncident(incident: {
  id?: number;
  type?: string;
  typeIncident?: { nom?: string };
  latitude?: number;
  longitude?: number;
  gravite?: number;
}): Promise<DecisionResult> {
  try {
    // Validation des données
    if (!incident.latitude || !incident.longitude) {
      throw new Error('Coordonnées de l\'incident manquantes');
    }

    const incidentType = incident.type || incident.typeIncident?.nom || 'fire';
    
    const decisionIncident: DecisionEngineIncident = {
      id: incident.id?.toString() || `incident-${Date.now()}`,
      type: mapIncidentType(incidentType),
      gravity: incident.gravite || 2,
      location: {
        latitude: incident.latitude,
        longitude: incident.longitude,
      },
      description: `Incident ${incidentType} - Gravité ${incident.gravite || 2}`,
      timestamp: new Date().toISOString(),
    };

    console.log('🧠 Envoi vers le moteur de décision:', decisionIncident);

    const response = await fetch(`${DECISION_ENGINE_URL}/decision/process-incident`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        incident: decisionIncident,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur API: ${response.status} - ${errorText}`);
    }

    const result: DecisionResult = await response.json();
    
    console.log('✅ Réponse du moteur de décision:', result);
    
    return result;
    
  } catch (error) {
    console.error('❌ Erreur moteur de décision:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    };
  }
}

/**
 * Teste la connectivité avec le moteur de décision
 */
export async function testDecisionEngineConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${DECISION_ENGINE_URL}/health`);
    return response.ok;
  } catch (error) {
    console.error('Test de connexion échoué:', error);
    return false;
  }
}

/**
 * Formate le temps d'arrivée estimé
 */
export function formatEstimatedArrival(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch {
    return 'N/A';
  }
}

/**
 * Formate la distance
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Formate la durée
 */
export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h${remainingMinutes.toString().padStart(2, '0')}`;
}