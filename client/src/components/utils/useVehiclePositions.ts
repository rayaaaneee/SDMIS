import { useCallback } from "react";
import { postWithAuth, putWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";

export interface VehiclePosition {
    vehicleId: number;
    latitude: number;
    longitude: number;
    timestamp?: string;
}

export function useVehiclePositions() {
    
    const updateVehiclePosition = useCallback(async (
        vehicleId: number, 
        latitude: number, 
        longitude: number
    ): Promise<void> => {
        try {
            console.log(`🚒 Mise à jour position véhicule ${vehicleId}:`, { latitude, longitude });
            
            // Utiliser l'endpoint de mise à jour des coordonnées
            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicleId}/coordinates`), 
                { latitude, longitude }
            );
            
            console.log('✅ Position véhicule mise à jour avec succès');
        } catch (error) {
            console.error('❌ Erreur mise à jour position véhicule:', error);
            throw error;
        }
    }, []);

    const createVehiclePosition = useCallback(async (
        vehicleId: number, 
        latitude: number, 
        longitude: number
    ): Promise<VehiclePosition> => {
        try {
            console.log(`🚒 Création position véhicule ${vehicleId}:`, { latitude, longitude });
            
            const position: VehiclePosition = {
                vehicleId,
                latitude,
                longitude,
            };
            
            const response = await postWithAuth<VehiclePosition>(
                getApiUrl(`/api/vehicles/${vehicleId}/position`), 
                position
            );
            
            console.log('✅ Position véhicule créée avec succès');
            return response;
        } catch (error) {
            console.error('❌ Erreur création position véhicule:', error);
            throw error;
        }
    }, []);

    const initializeVehiclePositions = useCallback(async (): Promise<{ count: number }> => {
        try {
            console.log('🚒 Initialisation des positions véhicules...');
            
            const response = await postWithAuth<{ message: string; count: number }>(
                getApiUrl('/api/vehicles/init-positions'),
                {}
            );
            
            console.log('✅ Positions véhicules initialisées:', response);
            return { count: response.count };
        } catch (error) {
            console.error('❌ Erreur initialisation positions véhicules:', error);
            throw error;
        }
    }, []);

    return {
        updateVehiclePosition,
        createVehiclePosition,
        initializeVehiclePositions,
    };
}