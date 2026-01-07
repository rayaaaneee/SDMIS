export interface Vehicle {
    id: number;
    disponibilite: string;
    statut: string;
    type: string;
}

export interface Barrack {
    id: number;
    nom: string;
    capacite_parking: number;
    latitude: number;
    longitude: number;
}

export interface Firefighter {
    id: number;
    name: string;
    surname: string;
    barrack: string;
}
