import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle, Barracks, Firefighter } from "@/model/database";

/**
 * Admin API service for managing vehicles, barracks, and users
 */

export type ApiVehicle = {
    id: number;
    licensePlate?: string | null;
    availability?: boolean | null;
    status?: string | null;
    barracks?: unknown;
    latitude?: number | null;
    longitude?: number | null;
};

export type ApiBarracks = {
    id: number;
    name: string;
    parkingCapacity: number;
    latitude: number;
    longitude: number;
};

type ApiFirefighter = {
    id: number;
    username?: string | null;
    firstName?: string | null;
    surname?: string | null;
    role?: string | null;
    barracks?: unknown;
    profilePictureUrl?: string | null;
};

// User types for admin management
export type ApiUser = {
    id: string;
    username: string;
    email?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    enabled: boolean;
    roles: string[];
    createdTimestamp?: number | null;
    profilePictureUrl?: string | null;
    barracks?: {
        id: number;
        name: string;
        latitude?: number;
        longitude?: number;
        parkingCapacity?: number;
    } | null;
    vehicle?: {
        id: number;
        licensePlate: string;
    } | null;
};

export type UserRole = "USER" | "OPERATOR" | "ADMIN";

function asArray<T>(value: unknown): T[] {
    return Array.isArray(value) ? (value as T[]) : [];
}

// ============= VEHICLES =============

export const getAllVehicles = async (): Promise<Vehicle[]> => {
    const response = await fetchWithAuth(getApiUrl("/api/vehicles"));
    if (!response.ok) {
        throw new Error(`Failed to fetch vehicles: ${response.statusText}`);
    }

    const raw: unknown = await response.json();
    const data = asArray<ApiVehicle>(raw);

    // Map API response to frontend Vehicle type
    return data.map((v) => ({
        id: v.id,
        licensePlate: v.licensePlate ?? "",
        availability: v.availability ? "available" : "unavailable",
        status: v.status ?? "",
        barracks: (v.barracks ?? {}) as Barracks,
        latitude: v.latitude ?? undefined,
        longitude: v.longitude ?? undefined,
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

    const data: unknown = await response.json();
    const v = data as ApiVehicle;

    return {
        id: v.id,
        licensePlate: v.licensePlate ?? "",
        availability: v.availability ? "available" : "unavailable",
        status: v.status ?? "",
        barracks: (v.barracks ?? {}) as Barracks,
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

    const data: unknown = await response.json();
    const v = data as ApiVehicle;

    return {
        id: v.id,
        licensePlate: v.licensePlate ?? "",
        availability: v.availability ? "available" : "unavailable",
        status: v.status ?? "",
        barracks: (v.barracks ?? {}) as Barracks,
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

    const raw: unknown = await response.json();
    const data = asArray<ApiBarracks>(raw);

    // Map API response to frontend Barracks type
    return data.map((c) => ({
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

    const data: unknown = await response.json();
    const c = data as ApiBarracks;

    return {
        id: c.id,
        name: c.name,
        parkingCapacity: c.parkingCapacity,
        latitude: c.latitude,
        longitude: c.longitude,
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

    const data: unknown = await response.json();
    const c = data as ApiBarracks;

    return {
        id: c.id,
        name: c.name,
        parkingCapacity: c.parkingCapacity,
        latitude: c.latitude,
        longitude: c.longitude,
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

    const raw: unknown = await response.json();
    const data = asArray<ApiFirefighter>(raw);

    // Map API response to frontend Firefighter type
    return data.map((u) => ({
        id: u.id,
        username: u.username ?? undefined,
        firstName: u.firstName ?? "",
        surname: u.surname ?? "",
        role: u.role ?? "FIREFIGHTER",
        barracks: (u.barracks ?? {}) as Barracks,
        profilePictureUrl: u.profilePictureUrl ?? null,
    }));
};

export const createFirefighter = async (firefighter: Omit<Firefighter, "id">): Promise<Firefighter> => {
    const response = await fetchWithAuth(getApiUrl("/api/firefighters"), {
        method: "POST",
        body: JSON.stringify({
            firstName: firefighter.firstName,
            surname: firefighter.surname,
            username: firefighter.username || `${firefighter.firstName.toLowerCase()}.${firefighter.surname.toLowerCase()}`,
            barracksId: firefighter.barracks?.id,
            role: firefighter.role || "FIREFIGHTER",
        }),
    });

    if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || `Failed to create firefighter: ${response.statusText}`);
    }

    const data: unknown = await response.json();
    const u = data as ApiFirefighter;

    return {
        id: u.id,
        username: u.username ?? undefined,
        firstName: u.firstName ?? "",
        surname: u.surname ?? "",
        role: u.role ?? "FIREFIGHTER",
        barracks: (u.barracks ?? {}) as Barracks,
        profilePictureUrl: u.profilePictureUrl ?? null,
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

    const data: unknown = await response.json();
    const u = data as ApiFirefighter;

    return {
        id: u.id,
        username: u.username ?? undefined,
        firstName: u.firstName ?? "",
        surname: u.surname ?? "",
        role: u.role ?? "FIREFIGHTER",
        barracks: (u.barracks ?? {}) as Barracks,
        profilePictureUrl: u.profilePictureUrl ?? null,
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

// ============= FIREFIGHTER PROFILE PICTURES =============

/**
 * Fetch firefighter's profile picture with authentication and return blob URL
 * This uses the same endpoint as user profile pictures since firefighters are users
 */
export const getFirefighterProfilePictureBlobUrl = async (username: string): Promise<string | null> => {
    try {
        const response = await fetchWithAuth(getApiUrl(`/api/user/profile-picture/${username}`));
        
        if (!response.ok) {
            // Return null if no picture found (404) or other errors
            return null;
        }
        
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } catch (error) {
        console.warn(`Failed to fetch profile picture for ${username}:`, error);
        return null;
    }
};

// ============= USERS (Admin Management) =============

/**
 * Get all users with their barracks information (admin only)
 */
export const getAllUsers = async (): Promise<ApiUser[]> => {
    const response = await fetchWithAuth(getApiUrl("/api/admin/users"));
    if (!response.ok) {
        if (response.status === 403) {
            throw new Error("Accès refusé : droits administrateur requis");
        }
        throw new Error(`Failed to fetch users: ${response.statusText}`);
    }

    const raw: unknown = await response.json();
    return asArray<ApiUser>(raw);
};

/**
 * Update a user's role (admin only)
 */
export const updateUserRole = async (username: string, role: UserRole): Promise<{ success: boolean; message: string }> => {
    const response = await fetchWithAuth(getApiUrl(`/api/admin/users/${username}/role`), {
        method: "PUT",
        body: JSON.stringify({ role }),
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || `Failed to update user role: ${response.statusText}`);
    }

    return data;
};

/**
 * Assign barracks to a user (admin only)
 */
export const assignUserBarracks = async (username: string, barracksId: number | null): Promise<{ success: boolean; message: string }> => {
    const response = await fetchWithAuth(getApiUrl(`/api/admin/users/${username}/barracks`), {
        method: "PUT",
        body: JSON.stringify({ barracksId }),
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || `Failed to assign barracks: ${response.statusText}`);
    }

    return data;
};

/**
 * Assign vehicle to a user (admin only)
 */
export const assignUserVehicle = async (username: string, vehicleId: number | null): Promise<{ success: boolean; message: string }> => {
    const response = await fetchWithAuth(getApiUrl(`/api/admin/users/${username}/vehicle`), {
        method: "PUT",
        body: JSON.stringify({ vehicleId }),
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || `Failed to assign vehicle: ${response.statusText}`);
    }

    return data;
};

/**
 * Fetch user's profile picture with authentication and return blob URL (admin only)
 */
export const getUserProfilePictureBlobUrl = async (username: string): Promise<string | null> => {
    try {
        const response = await fetchWithAuth(getApiUrl(`/api/admin/users/${username}/profile-picture`));
        
        if (!response.ok) {
            return null;
        }
        
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } catch (error) {
        console.warn(`Failed to fetch profile picture for ${username}:`, error);
        return null;
    }
};
