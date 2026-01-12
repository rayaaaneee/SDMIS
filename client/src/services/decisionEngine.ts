// Service pour communiquer avec le moteur de décision SDMIS

export interface DecisionEngineRequest {
  incident: {
    id?: number;
    type: string;
    latitude: number;
    longitude: number;
    severity: number;
    description?: string;
    besoinEau?: number;
    besoinEchelle?: boolean;
    besoinMedecin?: boolean;
  };
  availableVehicles: Array<{
    id: number;
    licensePlate: string;
    radioName: string;
    type: string;
    status: string;
    availability: boolean;
    latitude: number;
    longitude: number;
    waterCapacity?: number;
    porteeEchelle?: number;
    estMedicalise?: boolean;
    placesAssis?: number;
    barracksId?: number;
  }>;
}

export interface DecisionEngineResponse {
  incident: any;
  requirements: {
    besoinEau: number;
    besoinEchelle: boolean;
    besoinMedecin: boolean;
    priorite: string;
  };
  recommendedVehicles: Array<{
    vehicle: any;
    score: number;
    distance: number;
    travelTime: number;
    reasons: string[];
    distanceScore: number;
    specializationScore: number;
    availabilityScore: number;
  }>;
  analysis: {
    totalVehiclesAnalyzed: number;
    averageDistance: number;
    averageScore: number;
    processingTime: number;
  };
  timestamp: string;
}

const DECISION_ENGINE_URL = 'http://localhost:3001/api';

/**
 * Appelle le moteur de décision pour analyser un incident et recommander des véhicules
 */
export async function analyzeIncidentWithDecisionEngine(
  incident: any,
  availableVehicles: any[]
): Promise<DecisionEngineResponse> {
  try {
    console.log('🧠 [SERVICE] Envoi vers le moteur de décision:', { incident, vehicleCount: availableVehicles.length });

    const request: DecisionEngineRequest = {
      incident: {
        id: incident.id,
        type: incident.type || incident.typeIncident?.name || 'fire',
        latitude: incident.latitude || 0,
        longitude: incident.longitude || 0,
        severity: incident.severity || 2,
        description: `Incident ${incident.type || incident.typeIncident?.name || 'fire'}`,
        besoinEau: incident.besoinEau,
        besoinEchelle: incident.besoinEchelle,
        besoinMedecin: incident.besoinMedecin,
      },
      availableVehicles: availableVehicles.map(v => ({
        id: v.id || 0,
        licensePlate: v.licensePlate || `LP-${v.id}`,
        radioName: v.radioName || `Vehicle-${v.id}`,
        type: v.type || '',
        status: v.status || 'UNKNOWN',
        availability: v.availability !== false && 
                     (v.status === 'CASERNE' || v.status === 'PATROUILLE') &&
                     v.status !== 'EN_ROUTE' && v.status !== 'SUR_INTERVENTION' && v.status !== 'MAINTENANCE',
        latitude: v.latitude || 0,
        longitude: v.longitude || 0,
        waterCapacity: v.waterCapacity,
        porteeEchelle: v.porteeEchelle,
        estMedicalise: v.estMedicalise,
        placesAssis: v.placesAssis,
        barracksId: v.barracksId,
      }))
    };

    console.log('🧠 [SERVICE] Request formatée:', request);

    const response = await fetch(`${DECISION_ENGINE_URL}/decision/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    console.log('🧠 [SERVICE] Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ [SERVICE] Erreur API:', response.status, errorText);
      throw new Error(`Erreur API Decision Engine: ${response.status} - ${errorText}`);
    }

    const result: DecisionEngineResponse = await response.json();
    
    console.log('✅ [SERVICE] Réponse du moteur de décision:', result);
    
    return result;
    
  } catch (error) {
    console.error('❌ [SERVICE] Erreur moteur de décision:', error);
    throw error;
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