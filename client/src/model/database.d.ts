export interface Vehicle {
    id: number;
    availability: string; // "available" | "unavailable"
    status: string; // "BARRACKS" | "EN_ROUTE" | "ON_SITE" | etc.
    licensePlate: string; // Vehicle license plate
    barracks?: Barracks;
    latitude?: number;
    longitude?: number;
    type?: string; // e.g., "TRUCK", "CAR", "AMBULANCE", etc.
    equipment?: string[]; // List of equipment identifiers or names
    crewCapacity?: number; // Maximum number of crew members
    radioName?: string; // Radio call sign
    waterCapacity?: number; // in liters
    porteeEchelle?: number; // in meters
    placesAssis?: number; // number of seated places
    height?: number; // in meters
    weight?: number; // in tons
    estMedicalise?: boolean; // is the vehicle medicalized
}

export interface Barracks {
    id: number;
    name: string;
    parkingCapacity: number;
    latitude: number;
    longitude: number;
}

export interface Firefighter {
    id: number;
    username?: string;
    firstName: string;
    surname: string;
    role?: string; // "FIREFIGHTER" | "ADMIN" | "OFFICER"
    barracks: Barracks;
    profilePictureUrl?: string | null;
}
