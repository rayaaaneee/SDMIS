import { useCallback } from "react";
import { putWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "./useVehicles";

export type VehicleStatus = 'CASERNE' | 'PATROUILLE' | 'EN_ROUTE' | 'SUR_INTERVENTION' | 'MAINTENANCE';

export interface VehicleStatusUpdate {
    vehicleId: number;
    status: VehicleStatus;
    latitude?: number;
    longitude?: number;
}

export function useVehicleStatus() {
    
    const updateVehicleStatus = useCallback(async (
        vehicleId: number,
        status: VehicleStatus,
        position?: { lat: number; lng: number }
    ): Promise<void> => {
        try {
            console.log(`🚒 Mise à jour statut véhicule ${vehicleId}: ${status}`);
            
            const updateData: any = {
                status: status,
                availability: status === 'CASERNE' || status === 'PATROUILLE'
            };

            // Si une position est fournie, l'inclure
            if (position) {
                updateData.latitude = position.lat;
                updateData.longitude = position.lng;
            }

            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicleId}/state`),
                updateData
            );
            
            console.log(`✅ Statut véhicule ${vehicleId} mis à jour: ${status}`);
        } catch (error) {
            console.error('❌ Erreur mise à jour statut véhicule:', error);
            throw error;
        }
    }, []);

    const setVehicleToPatrol = useCallback(async (
        vehicle: Vehicle,
        patrolPosition: { lat: number; lng: number }
    ): Promise<void> => {
        if (!vehicle.id) throw new Error('ID véhicule manquant');
        
        try {
            // Mettre à jour le statut ET la position
            await updateVehicleStatus(vehicle.id, 'PATROUILLE', patrolPosition);
            
            // Mettre à jour la position séparément pour l'historique
            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicle.id}/coordinates`),
                {
                    latitude: patrolPosition.lat,
                    longitude: patrolPosition.lng
                }
            );
            
            console.log(`✅ Véhicule ${vehicle.radioName} en patrouille`);
        } catch (error) {
            console.error('❌ Erreur passage en patrouille:', error);
            throw error;
        }
    }, [updateVehicleStatus]);

    const returnVehicleToBarracks = useCallback(async (
        vehicle: Vehicle,
        barracksPosition: { lat: number; lng: number }
    ): Promise<void> => {
        if (!vehicle.id) throw new Error('ID véhicule manquant');
        
        try {
            // Remettre le véhicule à la caserne
            await updateVehicleStatus(vehicle.id, 'CASERNE', barracksPosition);
            
            // Mettre à jour la position à celle de la caserne
            await putWithAuth(
                getApiUrl(`/api/vehicles/${vehicle.id}/coordinates`),
                {
                    latitude: barracksPosition.lat,
                    longitude: barracksPosition.lng
                }
            );
            
            console.log(`✅ Véhicule ${vehicle.radioName} de retour en caserne`);
        } catch (error) {
            console.error('❌ Erreur retour caserne:', error);
            throw error;
        }
    }, [updateVehicleStatus]);

    const setVehicleEnRoute = useCallback(async (vehicleId: number): Promise<void> => {
        await updateVehicleStatus(vehicleId, 'EN_ROUTE');
    }, [updateVehicleStatus]);

    const setVehicleOnIntervention = useCallback(async (vehicleId: number): Promise<void> => {
        await updateVehicleStatus(vehicleId, 'SUR_INTERVENTION');
    }, [updateVehicleStatus]);

    const setVehicleMaintenance = useCallback(async (vehicleId: number): Promise<void> => {
        await updateVehicleStatus(vehicleId, 'MAINTENANCE');
    }, [updateVehicleStatus]);

    return {
        updateVehicleStatus,
        setVehicleToPatrol,
        returnVehicleToBarracks,
        setVehicleEnRoute,
        setVehicleOnIntervention,
        setVehicleMaintenance,
    };
}