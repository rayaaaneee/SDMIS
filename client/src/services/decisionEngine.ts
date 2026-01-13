// Service pour communiquer avec le moteur de décision SDMIS
import type { Incident, AnalyzableIncident, Vehicle } from '@/types/domain';

export interface DecisionEngineRequest {
  incident: {
    id?: number;
    type?: string;
    latitude: number;
    longitude: number;
    severity: number;
    description?: string;
    besoinEau?: number;
    besoinEchelle?: boolean;
    besoinMedecin?: boolean;
    typeIncident?: { nom?: string; name?: string };
    gravite?: number;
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
    available?: boolean;
  }>;
}

export interface DecisionEngineResponse {
  incident: DecisionEngineRequest['incident'];
  requirements: {
    besoinEau: number;
    besoinEchelle: boolean;
    besoinMedecin: boolean;
    priorite: string;
  };
  recommendedVehicles: Array<{
    vehicle: DecisionEngineRequest['availableVehicles'][number];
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
 * Normalizes an Incident to guarantee required fields for analysis.
 * Validates that latitude, longitude, and type are present.
 * Throws an error if critical fields are missing.
 */
export function normalizeIncidentForAnalysis(incident: Incident): AnalyzableIncident {
  // Validate critical fields
  if (!incident.id || incident.latitude == null || incident.longitude == null || !incident.type) {
    const missing = [];
    if (!incident.id) missing.push('id');
    if (incident.latitude == null) missing.push('latitude');
    if (incident.longitude == null) missing.push('longitude');
    if (!incident.type) missing.push('type');
    throw new Error(`Incident missing required fields for analysis: ${missing.join(', ')}`);
  }

  // Return normalized incident with guaranteed required fields
  return {
    ...incident,
    id: incident.id,
    latitude: incident.latitude,
    longitude: incident.longitude,
    type: incident.type,
    severity: incident.severity ?? incident.gravite ?? 2,
  };
}

/**
 * Normalizes available vehicles to match DecisionEngineRequest format
 */
export function normalizeAvailableVehicles(vehicles: Vehicle[]): DecisionEngineRequest['availableVehicles'] {
  return vehicles.map(v => ({
    id: v.id ?? 0,
    licensePlate: v.licensePlate ?? `LP-${v.id}`,
    radioName: v.radioName ?? `Vehicle-${v.id}`,
    type: v.type ?? '',
    status: v.status ?? 'UNKNOWN',
    availability: (v.availability ?? v.available ?? true) &&
      (v.status === 'CASERNE' || v.status === 'PATROUILLE'),
    latitude: v.latitude ?? 0,
    longitude: v.longitude ?? 0,
    waterCapacity: v.waterCapacity,
    porteeEchelle: v.porteeEchelle,
    estMedicalise: v.estMedicalise,
    placesAssis: v.placesAssis,
    barracksId: v.barracksId,
  }));
}

// Legacy interfaces for backward compatibility
export interface VehicleRecommendation {
  vehicle: DecisionEngineRequest['availableVehicles'][number];
  vehicleId?: number | string;  // Legacy property
  vehicleType?: string;          // Legacy property
  score: number;
  distance: number;
  travelTime: number;
  reasons: string[];
  distanceScore: number;
  specializationScore: number;
  availabilityScore: number;
  estimatedArrivalTime?: number; // Legacy property
  route?: {                        // Legacy property
    distance: number;
    duration: number;
  };
  waterRefillNeeded?: boolean;   // Legacy property
  caserne?: string;              // Legacy property
}

export interface DecisionResult {
  incident: DecisionEngineRequest['incident'];
  requirements: {
    besoinEau: number;
    besoinEchelle: boolean;
    besoinMedecin: boolean;
    priorite: string;
  };
  selectedVehicles: VehicleRecommendation[];
  rejectedVehicles: Array<{ vehicle: DecisionEngineRequest['availableVehicles'][number]; reason: string }>;
}

/**
 * Appelle le moteur de décision pour analyser un incident et recommander des véhicules
 */
export async function analyzeIncidentWithDecisionEngine(
  incident: AnalyzableIncident,
  availableVehicles: ReturnType<typeof normalizeAvailableVehicles>
): Promise<DecisionEngineResponse> {
  try {
    console.log('🧠 [SERVICE] Envoi vers le moteur de décision:', { incident, vehicleCount: availableVehicles.length });

    const request: DecisionEngineRequest = {
      incident: {
        id: incident.id,
        type: incident.type,
        latitude: incident.latitude,
        longitude: incident.longitude,
        severity: incident.severity,
        description: `Incident ${incident.type}`,
        besoinEau: incident.besoinEau,
        besoinEchelle: incident.besoinEchelle,
        besoinMedecin: incident.besoinMedecin,
      },
      availableVehicles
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

// Legacy function for backward compatibility
export async function analyzeIncident(
  incident: AnalyzableIncident,
  availableVehicles?: Vehicle[]
): Promise<{ success: boolean; result?: DecisionResult & { calculationTime: number }; error?: string; message?: string }> {
  try {
    const normalizedVehicles = normalizeAvailableVehicles(availableVehicles || []);
    const response = await analyzeIncidentWithDecisionEngine(incident, normalizedVehicles);
    return {
      success: true,
      result: {
        incident: response.incident,
        requirements: response.requirements,
        selectedVehicles: response.recommendedVehicles,
        rejectedVehicles: [],
        calculationTime: 150
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    };
  }
}

// Formatting functions for backward compatibility
export function formatDistance(distance: number): string {
  if (distance < 1000) {
    return `${distance}m`;
  }
  return `${(distance / 1000).toFixed(1)}km`;
}

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60); // arrondi à la minute la plus proche
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60);
    const m = (minutes % 60).toString().padStart(2, '0');
    return `${h}h${m}`;
  }
  return `${minutes}min`;
}

export function formatEstimatedArrival(seconds: number): string {
  const date = new Date(Date.now() + seconds * 1000);
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}