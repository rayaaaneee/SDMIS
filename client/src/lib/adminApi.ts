import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle, Barracks, Firefighter } from "@/model/database";

/**
 * Admin API service for managing vehicles, barracks, and firefighters
 */

// ============= VEHICLES =============

export const getAllVehicles = async (): Promise<Vehicle[]> => {
    const response = await fetchWithAuth(getApiUrl("/api/vehicles"));
    if (!response.ok) {
        throw new Error(`Failed to fetch vehicles: ${response.statusText}`);
    }
    const data = await response.json();
    
    // Map API response to frontend Vehicle type
    return data.map((v: any) => ({
        id: v.id,
        licensePlate: v.licensePlate || "",
        availability: v.availability ? "available" : "unavailable",
        status: v.status || "",
        barracks: v.barracks || {},
        latitude: v.latitude,
        longitude: v.longitude,
    }));
};

export const createVehicle = async (vehicle: Omit<Vehicle, "id">): Promise<Vehicle> => {
    const response = await fetchWithAuth(getApiUrl("/api/vehicles"), {
        method: "POST",
        body: JSON.stringify({
            licensePlate: vehicle.licensePlate,
            status: vehicle.status,
            availability: vehicle.availability === "available",
            barracksId: vehicle.barracks?.id,
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to create vehicle: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        id: data.id,
        licensePlate: data.licensePlate || "",
        availability: data.availability ? "available" : "unavailable",
        status: data.status || "",
        barracks: data.barracks || {},
    };
};

export const updateVehicle = async (id: number, vehicle: Partial<Vehicle>): Promise<Vehicle> => {
    const response = await fetchWithAuth(getApiUrl(`/api/vehicles/${id}/state`), {
        method: "PUT",
        body: JSON.stringify({
            status: vehicle.status,
            availability: vehicle.availability === "available",
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update vehicle: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        id: data.id,
        licensePlate: data.licensePlate || "",
        availability: data.availability ? "available" : "unavailable",
        status: data.status || "",
        barracks: data.barracks || {},
    };
};

export const deleteVehicle = async (id: number): Promise<void> => {
    const response = await fetchWithAuth(getApiUrl(`/api/vehicles/${id}`), {
        method: "DELETE",
    });

    if (!response.ok && response.status !== 204) {
        throw new Error(`Failed to delete vehicle: ${response.statusText}`);
    }
};

// ============= BARRACKS =============

export const getAllBarracks = async (): Promise<Barracks[]> => {
    const response = await fetchWithAuth(getApiUrl("/api/infrastructure/barracks"));
    if (!response.ok) {
        throw new Error(`Failed to fetch barracks: ${response.statusText}`);
    }
    const data = await response.json();
    
    // Map API response to frontend Barracks type
    return data.map((c: any) => ({
        id: c.id,
        name: c.name,
        parkingCapacity: c.parkingCapacity,
        latitude: c.latitude,
        longitude: c.longitude,
    }));
};

export const createBarracks = async (barracks: Omit<Barracks, "id">): Promise<Barracks> => {
    const response = await fetchWithAuth(getApiUrl("/api/infrastructure/barracks"), {
        method: "POST",
        body: JSON.stringify({
            name: barracks.name,
            parkingCapacity: barracks.parkingCapacity,
            latitude: barracks.latitude,
            longitude: barracks.longitude,
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to create barracks: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        id: data.id,
        name: data.name,
        parkingCapacity: data.parkingCapacity,
        latitude: data.latitude,
        longitude: data.longitude,
    };
};

export const updateBarracks = async (id: number, barracks: Partial<Barracks>): Promise<Barracks> => {
    const response = await fetchWithAuth(getApiUrl(`/api/infrastructure/barracks/${id}`), {
        method: "PUT",
        body: JSON.stringify({
            name: barracks.name,
            parkingCapacity: barracks.parkingCapacity,
            latitude: barracks.latitude,
            longitude: barracks.longitude,
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update barracks: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        id: data.id,
        name: data.name,
        parkingCapacity: data.parkingCapacity,
        latitude: data.latitude,
        longitude: data.longitude,
    };
};

export const deleteBarracks = async (id: number): Promise<void> => {
    const response = await fetchWithAuth(getApiUrl(`/api/infrastructure/barracks/${id}`), {
        method: "DELETE",
    });

    if (!response.ok && response.status !== 204) {
        throw new Error(`Failed to delete barracks: ${response.statusText}`);
    }
};

// ============= FIREFIGHTERS =============

export const getAllFirefighters = async (): Promise<Firefighter[]> => {
    const response = await fetchWithAuth(getApiUrl("/api/firefighters"));
    if (!response.ok) {
        throw new Error(`Failed to fetch firefighters: ${response.statusText}`);
    }
    const data = await response.json();
    
    // Map API response to frontend Firefighter type
    return data.map((u: any) => ({
        id: u.id,
        firstName: u.firstName || "",
        surname: u.surname || "",
        barracks: u.barracks || {},
    }));
};

export const createFirefighter = async (firefighter: Omit<Firefighter, "id">): Promise<Firefighter> => {
    const response = await fetchWithAuth(getApiUrl("/api/firefighters"), {
        method: "POST",
        body: JSON.stringify({
            firstName: firefighter.firstName,
            surname: firefighter.surname,
            username: `${firefighter.firstName.toLowerCase()}.${firefighter.surname.toLowerCase()}`,
            barracksId: firefighter.barracks?.id,
            role: "FIREFIGHTER",
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to create firefighter: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        id: data.id,
        firstName: data.firstName || "",
        surname: data.surname || "",
        barracks: data.barracks || {},
    };
};

export const updateFirefighter = async (id: number, firefighter: Partial<Firefighter>): Promise<Firefighter> => {
    const response = await fetchWithAuth(getApiUrl(`/api/firefighters/${id}`), {
        method: "PUT",
        body: JSON.stringify({
            firstName: firefighter.firstName,
            surname: firefighter.surname,
            barracksId: firefighter.barracks?.id,
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update firefighter: ${response.statusText}`);
    }

    const data = await response.json();
    return {
        id: data.id,
        firstName: data.firstName || "",
        surname: data.surname || "",
        barracks: data.barracks || {},
    };
};

export const deleteFirefighter = async (id: number): Promise<void> => {
    const response = await fetchWithAuth(getApiUrl(`/api/firefighters/${id}`), {
        method: "DELETE",
    });

    if (!response.ok && response.status !== 204) {
        throw new Error(`Failed to delete firefighter: ${response.statusText}`);
    }
};
