import { useCallback } from "react";
import { putWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "./useVehicles";
import type { Caserne } from "./useCasernes";

export function useVehicleInitialization() {
    
    const initializeVehiclePosition = useCallback(async (
        vehicle: Vehicle,
        caserne: Caserne
    ): Promise<void> => {
        if (!vehicle.id) {
            throw new Error('ID véhicule manquant');
        }

        try {
            console.log(`🚒 Initialisation position véhicule ${vehicle.radioName} à la caserne ${caserne.name}`);
            
            // Mettre à jour les coordonnées du véhicule
            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicle.id}/coordinates`),
                {
                    latitude: caserne.latitude,
                    longitude: caserne.longitude
                }
            );
            
            // Mettre à jour le statut à CASERNE
            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicle.id}/state`),
                {
                    status: 'CASERNE',
                    availability: true
                }
            );
            
            console.log(`✅ Véhicule ${vehicle.radioName} initialisé en caserne`);
        } catch (error) {
            console.error('❌ Erreur initialisation véhicule:', error);
            throw error;
        }
    }, []);

    const initializeAllVehiclesInBarracks = useCallback(async (
        vehicles: Vehicle[],
        casernes: Caserne[]
    ): Promise<{ success: number; errors: number }> => {
        let success = 0;
        let errors = 0;

        for (const vehicle of vehicles) {
            if (!vehicle.barracksId || (!vehicle.latitude && !vehicle.longitude)) {
                const caserne = casernes.find(c => c.id === vehicle.barracksId);
                if (caserne) {
                    try {
                        await initializeVehiclePosition(vehicle, caserne);
                        success++;
                    } catch (error) {
                        console.error(`Erreur initialisation ${vehicle.radioName}:`, error);
                        errors++;
                    }
                }
            }
        }

        return { success, errors };
    }, [initializeVehiclePosition]);

    const fixVehicleWithoutPosition = useCallback(async (
        vehicleId: number,
        barracksId: number,
        casernes: Caserne[]
    ): Promise<void> => {
        const caserne = casernes.find(c => c.id === barracksId);
        if (!caserne) {
            throw new Error('Caserne introuvable');
        }

        try {
            // Mettre à jour position + statut en une fois
            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicleId}/coordinates`),
                {
                    latitude: caserne.latitude,
                    longitude: caserne.longitude
                }
            );

            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicleId}/state`),
                {
                    status: 'CASERNE',
                    availability: true
                }
            );

            console.log(`✅ Véhicule ${vehicleId} repositionné en caserne ${caserne.name}`);
        } catch (error) {
            console.error('❌ Erreur correction position véhicule:', error);
            throw error;
        }
    }, []);

    return {
        initializeVehiclePosition,
        initializeAllVehiclesInBarracks,
        fixVehicleWithoutPosition,
    };
}