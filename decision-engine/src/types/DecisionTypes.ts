// Types for the SDMIS Decision Engine

export interface Incident {
  id?: number;
  type: string;
  latitude: number;
  longitude: number;
  severity: number;
  description?: string;
  besoinEau?: number;
  besoinEchelle?: boolean;
  besoinMedecin?: boolean;
}

export interface Vehicle {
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
}

export interface VehicleRequirements {
  besoinEau: number;
  besoinEchelle: boolean;
  besoinMedecin: boolean;
  priorite: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface VehicleScore {
  vehicle: Vehicle;
  score: number;
  distance: number;
  travelTime: number;
  reasons: string[];
  distanceScore: number;
  specializationScore: number;
  availabilityScore: number;
}

export interface IncidentRequest {
  incident: Incident;
  availableVehicles: Vehicle[];
}

export interface DecisionResponse {
  incident: Incident;
  requirements: VehicleRequirements;
  recommendedVehicles: VehicleScore[];
  analysis: {
    totalVehiclesAnalyzed: number;
    averageDistance: number;
    averageScore: number;
    processingTime: number;
  };
  timestamp: string;
}