/**
 * Types métier partagés pour toute l'application
 */

export interface Incident {
    id?: number;
    type?: string;
    typeIncident?: { nom?: string; name?: string };
    latitude?: number;
    longitude?: number;
    severity?: number;
    gravite?: number;
    status?: string;
    besoinEau?: number;
    besoinEchelle?: boolean;
    besoinMedecin?: boolean;
    description?: string;
}

export type Vehicle = {
    id?: number;
    licensePlate?: string;
    radioName?: string;
    type?: string;
    status?: 'CASERNE' | 'PATROUILLE' | 'EN_ROUTE' | 'SUR_INTERVENTION' | 'MAINTENANCE';
    availability?: boolean;
    available?: boolean;
    waterCapacity?: number;
    porteeEchelle?: number;
    estMedicalise?: boolean;
    placesAssis?: number;
    height?: number;
    weight?: number;
    barracksId?: number;
    latitude?: number;
    longitude?: number;
    lastPosition?: {
        latitude: number;
        longitude: number;
        timestamp?: string;
    };
}

export interface Caserne {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
}

export interface CalculatedRoute {
    id?: string;
    vehicleId?: number;
    incidentId?: number;
    info: {
        distance: string;
        duration: string;
        durationValue: number;
    };
}

export interface Position {
    lat: number;
    lng: number;
}

export interface MapMarkerPosition extends Position {
    zoom: number;
    name?: string;
}
