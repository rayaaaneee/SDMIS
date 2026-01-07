export interface Vehicle {
    id: number;
    availability: string; // "available" | "unavailable"
    status: string; // "BARRACKS" | "EN_ROUTE" | "ON_SITE" | etc.
    licensePlate: string; // Vehicle license plate
    barracks?: Barracks;
    latitude?: number;
    longitude?: number;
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
    firstName: string;
    surname: string;
    barracks: Barracks;
}
